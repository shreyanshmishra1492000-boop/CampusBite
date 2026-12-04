from datetime import datetime

from pydantic import BaseModel, Field


class RestaurantResponse(BaseModel):
    id: int
    name: str
    address_text: str
    is_active: bool
    owner_user_id: int
    image_url: str | None = None


class MenuItemCreate(BaseModel):
    name: str = Field(min_length=1, max_length=200)
    description: str | None = None
    price_inr: int = Field(gt=0)
    is_available: bool = True
    image_url: str | None = None
    is_veg: bool = True
    category: str | None = None


class MenuItemUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=200)
    description: str | None = None
    price_inr: int | None = Field(default=None, gt=0)
    is_available: bool | None = None
    image_url: str | None = None
    is_veg: bool | None = None
    category: str | None = None


class MenuItemResponse(BaseModel):
    id: int
    restaurant_id: int
    name: str
    description: str | None
    price_inr: int
    is_available: bool
    image_url: str | None
    is_veg: bool
    category: str | None
    created_at: datetime
