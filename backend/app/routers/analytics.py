from fastapi import APIRouter, Query
from sqlalchemy import select, func as sqlfunc
from datetime import datetime, timezone, timedelta, date

from app.core.deps import DB, CurrentUser, CurrentHost
from app.models.focus import FocusRecord
from app.models.session import PersonalSession, ParticipantRoomSession
from app.models.room import RoomParticipant
from app.schemas.session import PersonalAnalyticsOut, RoomAnalyticsOut

router = APIRouter(prefix="/analytics", tags=["analytics"])


@router.get("/personal", response_model=PersonalAnalyticsOut)
async def personal_analytics(current_user: CurrentUser, db: DB, period: str = Query("weekly")):
    now = datetime.now(timezone.utc)
    if period == "daily":
        since = now - timedelta(days=1)
    elif period == "monthly":
        since = now - timedelta(days=30)
    else:
        since = now - timedelta(days=7)

    records = await db.execute(
        select(FocusRecord).where(
            FocusRecord.user_id == current_user.id,
            FocusRecord.created_at >= since,
        )
    )
    scores = [r.focus_score for r in records.scalars().all()]

    sessions = await db.execute(
        select(PersonalSession).where(
            PersonalSession.user_id == current_user.id,
            PersonalSession.started_at >= since,
            PersonalSession.status == "COMPLETED",
        )
    )
    session_list = sessions.scalars().all()
    total_seconds = sum((s.duration_seconds or 0) for s in session_list)

    return PersonalAnalyticsOut(
        average_focus=round(sum(scores) / len(scores), 2) if scores else 0.0,
        focus_hours=round(total_seconds / 3600, 2),
        session_count=len(session_list),
        period=period,
    )


@router.get("/rooms/{room_id}", response_model=RoomAnalyticsOut)
async def room_analytics(room_id: str, current_user: CurrentHost, db: DB):
    participants = await db.execute(
        select(RoomParticipant).where(RoomParticipant.room_id == room_id)
    )
    p_list = participants.scalars().all()
    total = len(p_list)
    active = sum(1 for p in p_list if p.status == "ACTIVE")
    distracted = 0

    # Get recent focus records for room
    records = await db.execute(
        select(FocusRecord).where(FocusRecord.room_session_id.isnot(None))
    )
    scores = [r.focus_score for r in records.scalars().all()]
    distracted = sum(1 for s in scores if s <= 30)

    return RoomAnalyticsOut(
        average_focus=round(sum(scores) / len(scores), 2) if scores else 0.0,
        participants=total,
        active_participants=active,
        distracted_count=distracted,
        attendance_rate=round((active / total * 100), 1) if total else 0.0,
    )


@router.get("/rooms/{room_id}/participants")
async def room_participant_analytics(room_id: str, current_user: CurrentHost, db: DB):
    participants = await db.execute(
        select(RoomParticipant).where(RoomParticipant.room_id == room_id)
    )
    return {"success": True, "data": [{"userId": p.user_id, "status": p.status} for p in participants.scalars().all()]}
