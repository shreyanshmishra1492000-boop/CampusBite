from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.order import Order
from app.models.reminder import AdminReminderLog
from app.models.restaurant import Restaurant
from app.models.user import User


def create_admin_reminder(
    db: Session,
    order_id: int,
    message: str,
    actor: User,
) -> AdminReminderLog:
    if not actor.restaurant_id and actor.role.value != "OWNER":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only restaurant owners can create reminders")

    order = db.get(Order, order_id)
    if not order:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found")

    restaurant = db.get(Restaurant, order.restaurant_id)
    if not restaurant or restaurant.owner_user_id != actor.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Order belongs to another restaurant")

    reminder = AdminReminderLog(
        order_id=order.id,
        restaurant_id=restaurant.id,
        message=message.strip(),
    )
    db.add(reminder)
    db.commit()
    db.refresh(reminder)
    return reminder


def list_admin_reminders(db: Session, restaurant_id: int) -> list[AdminReminderLog]:
    return list(db.scalars(
        select(AdminReminderLog)
        .where(AdminReminderLog.restaurant_id == restaurant_id)
        .order_by(AdminReminderLog.created_at.desc())
    ).all())
