from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.db.session import get_db
from app.models.enums import OrderStatus, UserRole
from app.models.order import Order
from app.models.user import User
from app.schemas.common import Paginated
from app.schemas.order import OrderResponse
from app.utils.pagination import paginated

router = APIRouter(prefix="/delivery", tags=["delivery"])


def require_delivery(user: User) -> User:
    if user.role != UserRole.DELIVERY:
        raise HTTPException(status_code=403, detail="Only delivery partners can access this resource")
    return user


@router.get("/orders", response_model=Paginated[OrderResponse])
def assigned_orders(
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=10, ge=1, le=100),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    require_delivery(user)
    query = select(Order).where(Order.delivery_partner_id == user.id)
    offset = (page - 1) * limit
    total = db.scalar(select(func.count()).select_from(query.subquery())) or 0
    orders = db.scalars(query.order_by(Order.placed_at.desc()).offset(offset).limit(limit)).all()
    return Paginated.model_validate(paginated(
        items=[OrderResponse.model_validate(order, from_attributes=True) for order in orders],
        total=total,
        page=page,
        limit=limit,
    ))


@router.get("/available", response_model=Paginated[OrderResponse])
def available_orders(
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=10, ge=1, le=100),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    require_delivery(user)
    query = select(Order).where(
        Order.status == OrderStatus.ASSIGNED,
        Order.delivery_partner_id.is_(None),
    )
    offset = (page - 1) * limit
    total = db.scalar(select(func.count()).select_from(query.subquery())) or 0
    orders = db.scalars(query.order_by(Order.placed_at.desc()).offset(offset).limit(limit)).all()
    return Paginated.model_validate(paginated(
        items=[OrderResponse.model_validate(order, from_attributes=True) for order in orders],
        total=total,
        page=page,
        limit=limit,
    ))
