from fastapi import APIRouter
from sqlalchemy import select
from typing import List

from app.core.deps import DB, CurrentUser
from app.models.notification import Notification
from app.schemas.session import NotificationOut

router = APIRouter(prefix="/notifications", tags=["notifications"])


@router.get("", response_model=List[NotificationOut])
async def list_notifications(current_user: CurrentUser, db: DB):
    result = await db.execute(
        select(Notification)
        .where(Notification.user_id == current_user.id)
        .order_by(Notification.created_at.desc())
        .limit(50)
    )
    return [NotificationOut.model_validate(n) for n in result.scalars().all()]


@router.patch("/{notification_id}/read")
async def mark_read(notification_id: str, current_user: CurrentUser, db: DB):
    result = await db.execute(
        select(Notification).where(Notification.id == notification_id, Notification.user_id == current_user.id)
    )
    n = result.scalar_one_or_none()
    if n:
        n.is_read = True
        await db.commit()
    return {"success": True}


@router.patch("/read-all")
async def mark_all_read(current_user: CurrentUser, db: DB):
    result = await db.execute(
        select(Notification).where(Notification.user_id == current_user.id, Notification.is_read == False)
    )
    for n in result.scalars().all():
        n.is_read = True
    await db.commit()
    return {"success": True}


@router.delete("/{notification_id}", status_code=204)
async def delete_notification(notification_id: str, current_user: CurrentUser, db: DB):
    result = await db.execute(
        select(Notification).where(Notification.id == notification_id, Notification.user_id == current_user.id)
    )
    n = result.scalar_one_or_none()
    if n:
        await db.delete(n)
        await db.commit()
