from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.security import create_access_token, hash_password, verify_password
from app.db.session import get_db
from app.models.restaurant import Restaurant
from app.models.user import User
from app.schemas.user import LoginRequest, RegisterRequest, TokenResponse, UserResponse

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
def register(payload: RegisterRequest, db: Session = Depends(get_db)):
    if db.scalar(select(User).where(User.email == payload.email.lower())):
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email already registered")
    user = User(
        email=str(payload.email).lower(),
        password_hash=hash_password(payload.password),
        full_name=payload.full_name,
        role=payload.role,
    )
    db.add(user)
    db.flush()
    if payload.role.value == "OWNER":
        restaurant = Restaurant(
            name=payload.restaurant_name,
            address_text=payload.restaurant_address,
            is_active=True,
            owner_user_id=user.id,
        )
        db.add(restaurant)
        db.flush()
        user.restaurant_id = restaurant.id
    db.commit()
    db.refresh(user)
    return TokenResponse(
        access_token=create_access_token(str(user.id), user.role.value),
        role=user.role,
        user_id=user.id,
        user=UserResponse.model_validate(user, from_attributes=True),
    )


@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    user = db.scalar(select(User).where(User.email == payload.email.lower()))
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password")
    return TokenResponse(
        access_token=create_access_token(str(user.id), user.role.value),
        role=user.role,
        user_id=user.id,
        user=UserResponse.model_validate(user, from_attributes=True),
    )
