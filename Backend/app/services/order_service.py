from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.enums import OrderStatus, UserRole
from app.models.order import Order
from app.models.restaurant import Restaurant
from app.models.user import User


ALLOWED_TRANSITIONS: dict[OrderStatus, set[OrderStatus]] = {
    OrderStatus.PLACED: {OrderStatus.ACCEPTED, OrderStatus.CANCELLED},
    OrderStatus.ACCEPTED: {OrderStatus.PREPARING, OrderStatus.CANCELLED},
    OrderStatus.PREPARING: {OrderStatus.READY, OrderStatus.CANCELLED},
    OrderStatus.READY: {OrderStatus.ASSIGNED, OrderStatus.CANCELLED},
    OrderStatus.ASSIGNED: {OrderStatus.OUT_FOR_DELIVERY, OrderStatus.CANCELLED},
    OrderStatus.OUT_FOR_DELIVERY: {OrderStatus.DELIVERED, OrderStatus.CANCELLED},
}


def transition_order(
    db: Session,
    order: Order,
    next_status: OrderStatus,
    actor: User,
    delivery_partner_id: int | None = None,
) -> Order:
    if next_status not in ALLOWED_TRANSITIONS.get(order.status, set()):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Transition {order.status.value} -> {next_status.value} is not allowed",
        )

    if next_status == OrderStatus.CANCELLED:
        if actor.role == UserRole.CUSTOMER:
            if order.customer_id != actor.id or order.status != OrderStatus.PLACED:
                raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Customer cannot cancel this order")
        elif actor.role != UserRole.OWNER:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only owner or customer can cancel")
        else:
            restaurant = db.get(Restaurant, order.restaurant_id)
            if not restaurant or restaurant.owner_user_id != actor.id:
                raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Order belongs to another restaurant")
    elif actor.role == UserRole.OWNER:
        restaurant = db.get(Restaurant, order.restaurant_id)
        if not restaurant or restaurant.owner_user_id != actor.id:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Order belongs to another restaurant")
        if next_status == OrderStatus.ASSIGNED:
            if delivery_partner_id is None:
                raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="delivery_partner_id is required")
            partner = db.get(User, delivery_partner_id)
            if not partner or partner.role != UserRole.DELIVERY:
                raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Invalid delivery partner")
            order.delivery_partner_id = delivery_partner_id
    elif actor.role == UserRole.DELIVERY:
        if order.delivery_partner_id != actor.id:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Order is not assigned to you")
        if next_status not in {OrderStatus.OUT_FOR_DELIVERY, OrderStatus.DELIVERED}:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Delivery partner cannot perform this transition")
    else:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Role cannot change order status")

    order.status = next_status
    db.commit()
    db.refresh(order)
    return order
