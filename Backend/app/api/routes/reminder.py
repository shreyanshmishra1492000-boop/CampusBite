from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.db.session import get_db
from app.models.enums import UserRole
from app.models.user import User
from app.schemas.reminder import ReminderCreate, ReminderResponse
from app.services.reminder_service import create_admin_reminder, list_admin_reminders

router = APIRouter(prefix="/reminders", tags=["reminders"])


@router.post("/{order_id}", response_model=ReminderResponse, status_code=status.HTTP_201_CREATED)
def create_reminder(
    order_id: int,
    payload: ReminderCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    if user.role != UserRole.OWNER:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only owners can create reminders")
    return create_admin_reminder(db, order_id, payload.message, user)


@router.get("", response_model=list[ReminderResponse])
def get_reminders(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    if user.role != UserRole.OWNER:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only owners can view reminders")
    if user.restaurant_id is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Owner restaurant not found")
    return list_admin_reminders(db, user.restaurant_id)
