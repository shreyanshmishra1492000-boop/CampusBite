from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.db.session import get_db
from app.models.enums import PaymentStatus, ReturnStatus
from app.models.order import Order, OrderItem
from app.models.restaurant import MenuItem, Restaurant
from app.models.user import User
from app.schemas.common import Paginated
from app.schemas.order import OrderCreate, OrderResponse, StatusUpdate
from app.services.order_service import transition_order
from app.utils.pagination import paginated

router = APIRouter(prefix="/orders", tags=["orders"])


def order_response(db: Session, order: Order) -> OrderResponse:
    return OrderResponse.model_validate(order, from_attributes=True)


@router.post("", response_model=OrderResponse, status_code=status.HTTP_201_CREATED)
def place_order(payload: OrderCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    if user.role.value != "CUSTOMER":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only customers can place orders")

    restaurant = db.get(Restaurant, payload.restaurant_id)
    if not restaurant or not restaurant.is_active:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Restaurant not found or inactive")

    menu_ids = [item.menu_item_id for item in payload.items]
    items = db.scalars(select(MenuItem).where(MenuItem.id.in_(menu_ids))).all()
    by_id = {item.id: item for item in items}
    if len(by_id) != len(set(menu_ids)):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="One or more menu items were not found")

    subtotal = 0
    snapshots: list[tuple[MenuItem, int]] = []
    quantities: dict[int, int] = {}
    for requested in payload.items:
        menu_item = by_id[requested.menu_item_id]
        if menu_item.restaurant_id != payload.restaurant_id:
            raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Menu item belongs to another restaurant")
        if not menu_item.is_available:
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=f"Menu item {menu_item.name} is unavailable")
        quantities[menu_item.id] = quantities.get(menu_item.id, 0) + requested.quantity

    for menu_item_id, quantity in quantities.items():
        menu_item = by_id[menu_item_id]
        subtotal += menu_item.price_inr * quantity
        snapshots.append((menu_item, quantity))

    order = Order(
        customer_id=user.id,
        restaurant_id=payload.restaurant_id,
        delivery_address_text=payload.delivery_address_text,
        notes=payload.notes,
        subtotal_inr=subtotal,
        payment_status=PaymentStatus.MOCK_PAID,
    )
    db.add(order)
    db.flush()
    for menu_item, quantity in snapshots:
        db.add(OrderItem(
            order_id=order.id,
            menu_item_id=menu_item.id,
            item_name_snapshot=menu_item.name,
            unit_price_snapshot=menu_item.price_inr,
            quantity=quantity,
        ))
    db.commit()
    db.refresh(order)
    return order_response(db, order)


@router.get("", response_model=Paginated[OrderResponse])
def list_orders(
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=10, ge=1, le=100),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    query = select(Order)
    if user.role.value == "CUSTOMER":
        query = query.where(Order.customer_id == user.id)
    elif user.role.value == "OWNER":
        query = query.join(Restaurant, Restaurant.id == Order.restaurant_id).where(
            Restaurant.owner_user_id == user.id
        )
    elif user.role.value == "DELIVERY":
        query = query.where(Order.delivery_partner_id == user.id)
    offset = (page - 1) * limit
    total = db.scalar(select(func.count()).select_from(query.subquery())) or 0
    orders = db.scalars(query.order_by(Order.placed_at.desc()).offset(offset).limit(limit)).all()
    pages = (total + limit - 1) // limit
    return Paginated.model_validate(paginated(
        items=[order_response(db, order) for order in orders],
        total=total,
        page=page,
        limit=limit,
    ))


@router.patch("/{order_id}/status", response_model=OrderResponse)
def update_order_status(
    order_id: int,
    payload: StatusUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    order = db.get(Order, order_id)
    if not order:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found")
    updated = transition_order(db, order, payload.status, user, payload.delivery_partner_id)
    return order_response(db, updated)
