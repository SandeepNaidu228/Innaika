from fastapi import APIRouter, HTTPException
from sqlalchemy import select, func as sqlfunc
from datetime import datetime, timezone
import uuid

from app.core.deps import DB, CurrentUser, CurrentHost
from app.models.session import PersonalSession, RoomSession, ParticipantRoomSession
from app.models.focus import FocusRecord
from app.schemas.session import PersonalSessionOut, RoomSessionOut, FocusRecordCreate, FocusRecordOut
from typing import List

router = APIRouter(tags=["sessions"])

# ── Personal Sessions ─────────────────────────────────────────────────────────

personal_router = APIRouter(prefix="/personal-sessions")


@personal_router.post("/start", status_code=201)
async def start_personal_session(current_user: CurrentUser, db: DB):
    # End any active session first
    active = await db.execute(
        select(PersonalSession).where(PersonalSession.user_id == current_user.id, PersonalSession.status == "ACTIVE")
    )
    for s in active.scalars().all():
        s.status = "CANCELLED"

    session = PersonalSession(id=str(uuid.uuid4()), user_id=current_user.id, status="ACTIVE")
    db.add(session)
    await db.commit()
    return {"success": True, "data": {"sessionId": session.id}}


@personal_router.post("/{session_id}/end")
async def end_personal_session(session_id: str, current_user: CurrentUser, db: DB):
    result = await db.execute(
        select(PersonalSession).where(PersonalSession.id == session_id, PersonalSession.user_id == current_user.id)
    )
    session = result.scalar_one_or_none()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    now = datetime.now(timezone.utc)
    session.status = "COMPLETED"
    session.ended_at = now
    if session.started_at:
        started = session.started_at.replace(tzinfo=timezone.utc) if session.started_at.tzinfo is None else session.started_at
        session.duration_seconds = int((now - started).total_seconds())

    # Compute stats from focus records
    records = await db.execute(
        select(FocusRecord).where(FocusRecord.personal_session_id == session_id)
    )
    scores = [r.focus_score for r in records.scalars().all()]
    if scores:
        session.average_focus = round(sum(scores) / len(scores), 2)
        session.max_focus = max(scores)
        session.min_focus = min(scores)

    await db.commit()
    return {"success": True, "data": PersonalSessionOut.model_validate(session)}


@personal_router.get("", response_model=List[PersonalSessionOut])
async def list_personal_sessions(current_user: CurrentUser, db: DB):
    result = await db.execute(
        select(PersonalSession).where(PersonalSession.user_id == current_user.id).order_by(PersonalSession.started_at.desc())
    )
    return [PersonalSessionOut.model_validate(s) for s in result.scalars().all()]


@personal_router.get("/{session_id}", response_model=PersonalSessionOut)
async def get_personal_session(session_id: str, current_user: CurrentUser, db: DB):
    result = await db.execute(
        select(PersonalSession).where(PersonalSession.id == session_id, PersonalSession.user_id == current_user.id)
    )
    session = result.scalar_one_or_none()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    return PersonalSessionOut.model_validate(session)


# ── Room Sessions ─────────────────────────────────────────────────────────────

room_session_router = APIRouter(prefix="/rooms")


@room_session_router.post("/{room_id}/sessions/start", status_code=201)
async def start_room_session(room_id: str, current_user: CurrentHost, db: DB):
    session = RoomSession(
        id=str(uuid.uuid4()),
        room_id=room_id,
        host_id=current_user.id,
        status="ACTIVE",
        started_at=datetime.now(timezone.utc),
    )
    db.add(session)
    await db.commit()
    return {"success": True, "data": {"sessionId": session.id}}


@room_session_router.post("/{room_id}/sessions/{session_id}/end")
async def end_room_session(room_id: str, session_id: str, current_user: CurrentHost, db: DB):
    result = await db.execute(select(RoomSession).where(RoomSession.id == session_id, RoomSession.room_id == room_id))
    session = result.scalar_one_or_none()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    session.status = "COMPLETED"
    session.ended_at = datetime.now(timezone.utc)
    await db.commit()
    return {"success": True}


@room_session_router.post("/{room_id}/sessions/{session_id}/join")
async def join_room_session(room_id: str, session_id: str, current_user: CurrentUser, db: DB):
    prs = ParticipantRoomSession(
        id=str(uuid.uuid4()),
        room_session_id=session_id,
        user_id=current_user.id,
    )
    db.add(prs)
    await db.commit()
    return {"success": True}


@room_session_router.post("/{room_id}/sessions/{session_id}/leave")
async def leave_room_session(room_id: str, session_id: str, current_user: CurrentUser, db: DB):
    result = await db.execute(
        select(ParticipantRoomSession).where(
            ParticipantRoomSession.room_session_id == session_id,
            ParticipantRoomSession.user_id == current_user.id,
            ParticipantRoomSession.left_at.is_(None),
        )
    )
    prs = result.scalar_one_or_none()
    if prs:
        now = datetime.now(timezone.utc)
        prs.left_at = now
        joined = prs.joined_at.replace(tzinfo=timezone.utc) if prs.joined_at.tzinfo is None else prs.joined_at
        prs.attendance_duration = int((now - joined).total_seconds())
        await db.commit()
    return {"success": True}


@room_session_router.get("/{room_id}/sessions", response_model=List[RoomSessionOut])
async def list_room_sessions(room_id: str, current_user: CurrentUser, db: DB):
    result = await db.execute(select(RoomSession).where(RoomSession.room_id == room_id).order_by(RoomSession.created_at.desc()))
    return [RoomSessionOut.model_validate(s) for s in result.scalars().all()]


# ── Focus Records ─────────────────────────────────────────────────────────────

focus_router = APIRouter(prefix="/focus-records")


@focus_router.post("", status_code=201)
async def store_focus_record(payload: FocusRecordCreate, current_user: CurrentUser, db: DB):
    record = FocusRecord(
        id=str(uuid.uuid4()),
        user_id=current_user.id,
        personal_session_id=payload.session_id,
        room_session_id=payload.room_session_id,
        focus_score=payload.focus_score,
        face_detected=payload.face_detected,
        eyes_open=payload.eyes_open,
        head_direction=payload.head_direction,
    )
    db.add(record)
    await db.commit()
    return {"success": True}


@focus_router.get("/session/{session_id}", response_model=List[FocusRecordOut])
async def get_focus_timeline(session_id: str, current_user: CurrentUser, db: DB):
    result = await db.execute(
        select(FocusRecord).where(FocusRecord.personal_session_id == session_id).order_by(FocusRecord.created_at)
    )
    return [FocusRecordOut.model_validate(r) for r in result.scalars().all()]
