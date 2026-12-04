from datetime import datetime

from pydantic import BaseModel, Field


class ReminderCreate(BaseModel):
    message: str = Field(min_length=1, max_length=2000)


class ReminderResponse(BaseModel):
    id: int
    order_id: int
    restaurant_id: int
    message: str
    created_at: datetime
