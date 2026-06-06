from fastapi import APIRouter, HTTPException
from sqlalchemy import select
from app.core.deps import DB, CurrentUser
from app.core.security import verify_password, get_password_hash
from app.models.user import User
from app.schemas.auth import UserOut, UpdateProfileRequest, ChangePasswordRequest

router = APIRouter(prefix="/users", tags=["users"])


@router.get("/profile", response_model=UserOut)
async def get_profile(current_user: CurrentUser):
    return UserOut.model_validate(current_user)


@router.patch("/profile", response_model=UserOut)
async def update_profile(payload: UpdateProfileRequest, current_user: CurrentUser, db: DB):
    if payload.name is not None:
        current_user.name = payload.name
    if payload.avatar_url is not None:
        current_user.avatar_url = payload.avatar_url
    await db.commit()
    await db.refresh(current_user)
    return UserOut.model_validate(current_user)


@router.patch("/password")
async def change_password(payload: ChangePasswordRequest, current_user: CurrentUser, db: DB):
    if not verify_password(payload.current_password, current_user.password_hash):
        raise HTTPException(status_code=400, detail="Current password is incorrect")
    current_user.password_hash = get_password_hash(payload.new_password)
    await db.commit()
    return {"success": True, "message": "Password updated"}
