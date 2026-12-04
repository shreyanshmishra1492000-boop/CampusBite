from datetime import datetime

from pydantic import BaseModel, Field

from app.models.enums import OrderStatus, PaymentStatus, ReturnStatus


class OrderItemCreate(BaseModel):
    menu_item_id: int
    quantity: int = Field(gt=0)


class OrderCreate(BaseModel):
    restaurant_id: int
    delivery_address_text: str = Field(min_length=1)
    notes: str | None = None
    items: list[OrderItemCreate] = Field(min_length=1)


class StatusUpdate(BaseModel):
    status: OrderStatus
    delivery_partner_id: int | None = None


class OrderItemResponse(BaseModel):
    id: int
    menu_item_id: int
    item_name_snapshot: str
    unit_price_snapshot: int
    quantity: int


class OrderResponse(BaseModel):
    id: int
    customer_id: int
    restaurant_id: int
    delivery_partner_id: int | None
    status: OrderStatus
    delivery_address_text: str
    notes: str | None
    subtotal_inr: int
    payment_status: PaymentStatus
    return_status: ReturnStatus
    return_reason: str | None
    return_admin_note: str | None
    placed_at: datetime
    updated_at: datetime
