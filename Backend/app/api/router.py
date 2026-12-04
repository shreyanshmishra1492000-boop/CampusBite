from fastapi import APIRouter

from app.api.routes import auth, delivery, health, order, owner, reminder, restaurants

api_router = APIRouter()
api_router.include_router(health.router)
api_router.include_router(auth.router)
api_router.include_router(order.router)
api_router.include_router(reminder.router)
api_router.include_router(restaurants.router)
api_router.include_router(owner.router)
api_router.include_router(delivery.router)
