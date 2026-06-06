from fastapi import APIRouter
from sqlalchemy import select

from app.core.deps import DB, CurrentUser
from app.models.settings import UserSettings
from app.schemas.session import SettingsOut, SettingsUpdate

router = APIRouter(prefix="/settings", tags=["settings"])


@router.get("", response_model=SettingsOut)
async def get_settings(current_user: CurrentUser, db: DB):
    result = await db.execute(select(UserSettings).where(UserSettings.user_id == current_user.id))
    s = result.scalar_one_or_none()
    if not s:
        s = UserSettings(user_id=current_user.id)
        db.add(s)
        await db.commit()
        await db.refresh(s)
    return SettingsOut.model_validate(s)


@router.patch("", response_model=SettingsOut)
async def update_settings(payload: SettingsUpdate, current_user: CurrentUser, db: DB):
    result = await db.execute(select(UserSettings).where(UserSettings.user_id == current_user.id))
    s = result.scalar_one_or_none()
    if not s:
        s = UserSettings(user_id=current_user.id)
        db.add(s)

    for field, value in payload.model_dump(exclude_none=True).items():
        setattr(s, field, value)
    await db.commit()
    await db.refresh(s)
    return SettingsOut.model_validate(s)
