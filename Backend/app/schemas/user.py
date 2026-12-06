from datetime import datetime

from pydantic import BaseModel, EmailStr, Field, field_validator, model_validator

from app.models.enums import UserRole


class RegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    full_name: str = Field(min_length=1, max_length=200)
    role: UserRole = UserRole.CUSTOMER
    restaurant_name: str | None = Field(default=None, min_length=1, max_length=200)
    restaurant_address: str | None = Field(default=None, min_length=1, max_length=1000)

    @field_validator("role", mode="before")
    @classmethod
    def normalize_role(cls, value: object) -> object:
        if isinstance(value, str):
            return value.upper()
        return value

    @model_validator(mode="after")
    def require_restaurant_details_for_owners(self):
        if self.role == UserRole.OWNER and (not self.restaurant_name or not self.restaurant_address):
            raise ValueError("Restaurant name and address are required for owners")
        return self


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    id: int
    email: str
    full_name: str
    role: UserRole
    restaurant_id: int | None = None
    profile_image_url: str | None = None
    created_at: datetime


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: UserRole
    user_id: int
    user: UserResponse
