from fastapi import APIRouter, HTTPException, status
from sqlalchemy import select
from app.core.deps import DB, CurrentUser
from app.core.security import verify_password, get_password_hash, create_access_token
from app.models.user import User
from app.models.settings import UserSettings
from app.schemas.auth import (
    RegisterRequest, LoginRequest, LoginResponse,
    UserOut, UpdateProfileRequest, ChangePasswordRequest
)
import uuid

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", status_code=status.HTTP_201_CREATED)
async def register(payload: RegisterRequest, db: DB):
    # Check existing
    result = await db.execute(select(User).where(User.email == payload.email))
    if result.scalar_one_or_none():
        raise HTTPException(status_code=409, detail="Email already registered")

    user = User(
        id=str(uuid.uuid4()),
        name=payload.name,
        email=payload.email,
        password_hash=get_password_hash(payload.password),
        role="USER",
    )
    db.add(user)
    await db.flush()

    # Create default settings
    settings_obj = UserSettings(user_id=user.id)
    db.add(settings_obj)
    await db.commit()

    return {"success": True, "data": {"userId": user.id}}


@router.post("/login", response_model=LoginResponse)
async def login(payload: LoginRequest, db: DB):
    result = await db.execute(select(User).where(User.email == payload.email))
    user = result.scalar_one_or_none()

    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    token = create_access_token({"sub": user.id})
    return LoginResponse(access_token=token, user=UserOut.model_validate(user))


@router.get("/me", response_model=UserOut)
async def get_me(current_user: CurrentUser):
    return UserOut.model_validate(current_user)


@router.post("/logout")
async def logout(current_user: CurrentUser):
    return {"success": True, "message": "Logged out"}
