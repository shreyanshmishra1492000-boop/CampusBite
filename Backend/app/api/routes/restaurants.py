from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.db.session import get_db
from app.models.enums import UserRole
from app.models.restaurant import MenuItem, Restaurant
from app.models.user import User
from app.schemas.common import Paginated
from app.schemas.restaurant import (
    MenuItemCreate,
    MenuItemResponse,
    MenuItemUpdate,
    RestaurantResponse,
)
from app.utils.pagination import paginated

router = APIRouter(prefix="/restaurants", tags=["restaurants"])


@router.get("", response_model=Paginated[RestaurantResponse])
def list_restaurants(
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=10, ge=1, le=100),
    active_only: bool = True,
    db: Session = Depends(get_db),
):
    query = select(Restaurant)
    if active_only:
        query = query.where(Restaurant.is_active.is_(True))
    offset = (page - 1) * limit
    total = db.scalar(select(func.count()).select_from(query.subquery())) or 0
    restaurants = db.scalars(query.order_by(Restaurant.name).offset(offset).limit(limit)).all()
    return Paginated.model_validate(paginated(
        items=[RestaurantResponse.model_validate(item, from_attributes=True) for item in restaurants],
        total=total,
        page=page,
        limit=limit,
    ))


@router.get("/{restaurant_id}", response_model=RestaurantResponse)
def get_restaurant(restaurant_id: int, db: Session = Depends(get_db)):
    restaurant = db.get(Restaurant, restaurant_id)
    if not restaurant:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Restaurant not found")
    return restaurant


@router.get("/{restaurant_id}/menu", response_model=Paginated[MenuItemResponse])
def list_menu(
    restaurant_id: int,
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=100, ge=1, le=100),
    available_only: bool = False,
    db: Session = Depends(get_db),
):
    restaurant = db.get(Restaurant, restaurant_id)
    if not restaurant:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Restaurant not found")
    query = select(MenuItem).where(MenuItem.restaurant_id == restaurant_id)
    if available_only:
        query = query.where(MenuItem.is_available.is_(True))
    offset = (page - 1) * limit
    total = db.scalar(select(func.count()).select_from(query.subquery())) or 0
    items = db.scalars(query.order_by(MenuItem.name).offset(offset).limit(limit)).all()
    return Paginated.model_validate(paginated(
        items=[MenuItemResponse.model_validate(item, from_attributes=True) for item in items],
        total=total,
        page=page,
        limit=limit,
    ))


def require_restaurant_owner(db: Session, user: User, restaurant_id: int) -> Restaurant:
    if user.role != UserRole.OWNER:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only owners can manage menus")
    restaurant = db.get(Restaurant, restaurant_id)
    if not restaurant:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Restaurant not found")
    if restaurant.owner_user_id != user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Restaurant belongs to another owner")
    return restaurant


@router.post("/{restaurant_id}/menu", response_model=MenuItemResponse, status_code=status.HTTP_201_CREATED)
def create_menu_item(
    restaurant_id: int,
    payload: MenuItemCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    require_restaurant_owner(db, user, restaurant_id)
    item = MenuItem(restaurant_id=restaurant_id, **payload.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.patch("/{restaurant_id}/menu/{item_id}", response_model=MenuItemResponse)
def update_menu_item(
    restaurant_id: int,
    item_id: int,
    payload: MenuItemUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    require_restaurant_owner(db, user, restaurant_id)
    item = db.get(MenuItem, item_id)
    if not item or item.restaurant_id != restaurant_id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Menu item not found")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(item, field, value)
    db.commit()
    db.refresh(item)
    return item
