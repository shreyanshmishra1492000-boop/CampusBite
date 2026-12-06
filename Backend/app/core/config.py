import json
import os
from dataclasses import dataclass
from pathlib import Path

from dotenv import load_dotenv

BACKEND_DIR = Path(__file__).resolve().parents[2]
load_dotenv(BACKEND_DIR / ".env")


@dataclass(frozen=True)
class Settings:
    database_url: str
    jwt_secret: str
    jwt_algorithm: str
    access_token_expire_minutes: int
    cors_origins: list[str]


def get_settings() -> Settings:
    database_url = os.getenv("DATABASE_URL")
    if not database_url:
        raise RuntimeError("DATABASE_URL is required")
    if database_url.startswith("postgres://"):
        database_url = "postgresql://" + database_url[len("postgres://"):]
    if database_url.startswith("postgresql://"):
        database_url = "postgresql+psycopg://" + database_url[len("postgresql://"):]
    if not database_url.startswith(("postgresql://", "postgresql+psycopg://")):
        raise RuntimeError("DATABASE_URL must use PostgreSQL")

    jwt_secret = os.getenv("JWT_SECRET")
    if not jwt_secret:
        raise RuntimeError("JWT_SECRET is required")

    cors_origins_value = os.getenv(
        "CORS_ORIGINS",
        "http://localhost,http://127.0.0.1",
    )
    try:
        parsed_cors_origins = json.loads(cors_origins_value)
    except json.JSONDecodeError:
        parsed_cors_origins = cors_origins_value.split(",")

    if not isinstance(parsed_cors_origins, list):
        parsed_cors_origins = cors_origins_value.split(",")

    return Settings(
        database_url=database_url,
        jwt_secret=jwt_secret,
        jwt_algorithm=os.getenv("JWT_ALGORITHM", "HS256"),
        access_token_expire_minutes=int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "60")),
        cors_origins=[
            origin.strip().rstrip("/")
            for origin in parsed_cors_origins
            if isinstance(origin, str) and origin.strip().rstrip("/")
        ],
    )
