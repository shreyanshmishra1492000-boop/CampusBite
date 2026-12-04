from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.db.session import get_db
from app.models.enums import OrderStatus, UserRole
from app.models.order import Order
from app.models.restaurant import MenuItem, Restaurant
from app.models.user import User
from app.schemas.common import Paginated
from app.schemas.order import OrderResponse
from app.schemas.restaurant import MenuItemCreate, MenuItemResponse, MenuItemUpdate
from app.utils.pagination import paginated

router = APIRouter(prefix="/owner", tags=["owner"])


def owner_restaurant(db: Session, user: User) -> Restaurant:
    if user.role != UserRole.OWNER:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only owners can access this resource")
    restaurant = db.scalar(select(Restaurant).where(Restaurant.owner_user_id == user.id))
    if not restaurant:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Owner restaurant not found")
    return restaurant


@router.get("/dashboard")
def dashboard(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    restaurant = owner_restaurant(db, user)
    orders_query = select(Order).where(Order.restaurant_id == restaurant.id)
    total_orders = db.scalar(select(func.count()).select_from(orders_query.subquery())) or 0
    active_orders = db.scalar(
        select(func.count()).select_from(
            orders_query.where(Order.status.not_in([
                OrderStatus.DELIVERED,
                OrderStatus.CANCELLED,
            ])).subquery()
        )
    ) or 0
    revenue = db.scalar(
        select(func.coalesce(func.sum(Order.subtotal_inr), 0)).where(
            Order.restaurant_id == restaurant.id,
            Order.status == OrderStatus.DELIVERED,
        )
    ) or 0
    menu_items = db.scalar(
        select(func.count()).select_from(select(MenuItem).where(MenuItem.restaurant_id == restaurant.id).subquery())
    ) or 0
    return {
        "restaurant": restaurant,
        "total_orders": total_orders,
        "active_orders": active_orders,
        "delivered_revenue_inr": revenue,
        "menu_items": menu_items,
    }


@router.get("/orders", response_model=Paginated[OrderResponse])
def owner_orders(
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=10, ge=1, le=100),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    restaurant = owner_restaurant(db, user)
    query = select(Order).where(Order.restaurant_id == restaurant.id)
    offset = (page - 1) * limit
    total = db.scalar(select(func.count()).select_from(query.subquery())) or 0
    orders = db.scalars(query.order_by(Order.placed_at.desc()).offset(offset).limit(limit)).all()
    return Paginated.model_validate(paginated(
        items=[OrderResponse.model_validate(order, from_attributes=True) for order in orders],
        total=total,
        page=page,
        limit=limit,
    ))


@router.get("/menu", response_model=Paginated[MenuItemResponse])
def owner_menu(
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=100, ge=1, le=100),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    restaurant = owner_restaurant(db, user)
    query = select(MenuItem).where(MenuItem.restaurant_id == restaurant.id)
    offset = (page - 1) * limit
    total = db.scalar(select(func.count()).select_from(query.subquery())) or 0
    items = db.scalars(query.order_by(MenuItem.name).offset(offset).limit(limit)).all()
    return Paginated.model_validate(paginated(
        items=[MenuItemResponse.model_validate(item, from_attributes=True) for item in items],
        total=total,
        page=page,
        limit=limit,
    ))


@router.post("/menu", response_model=MenuItemResponse, status_code=status.HTTP_201_CREATED)
def owner_create_menu(payload: MenuItemCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    restaurant = owner_restaurant(db, user)
    item = MenuItem(restaurant_id=restaurant.id, **payload.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.patch("/menu/{item_id}", response_model=MenuItemResponse)
def owner_update_menu(
    item_id: int,
    payload: MenuItemUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    restaurant = owner_restaurant(db, user)
    item = db.get(MenuItem, item_id)
    if not item or item.restaurant_id != restaurant.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Menu item not found")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(item, field, value)
    db.commit()
    db.refresh(item)
    return item
