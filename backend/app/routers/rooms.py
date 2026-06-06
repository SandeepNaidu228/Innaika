from fastapi import APIRouter, HTTPException, Query, BackgroundTasks
from sqlalchemy import select, and_
from typing import Optional, List
from datetime import datetime, timezone, timedelta
import uuid, secrets

from app.core.deps import DB, CurrentUser, CurrentHost
from app.models.room import Room, RoomParticipant
from app.models.invitation import Invitation
from app.models.user import User
from app.schemas.room import RoomCreate, RoomUpdate, RoomOut, InviteRequest, InvitationOut, ParticipantOut
from app.core.email import send_invitation_email

router = APIRouter(prefix="/rooms", tags=["rooms"])


@router.post("", status_code=201)
async def create_room(payload: RoomCreate, current_user: CurrentHost, db: DB):
    room = Room(
        id=str(uuid.uuid4()),
        host_id=current_user.id,
        name=payload.name,
        description=payload.description,
        start_date=payload.start_date,
        end_date=payload.end_date,
        status="DRAFT",
    )
    db.add(room)
    await db.commit()
    return {"success": True, "data": RoomOut.model_validate(room)}


@router.get("", response_model=List[RoomOut])
async def list_rooms(
    current_user: CurrentUser,
    db: DB,
    status: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
):
    query = select(Room).where(Room.deleted_at.is_(None))

    # Hosts see their rooms; users see rooms they participate in
    if current_user.role not in ("HOST", "ADMIN"):
        participant_sub = select(RoomParticipant.room_id).where(
            RoomParticipant.user_id == current_user.id
        )
        query = query.where(Room.id.in_(participant_sub))
    else:
        query = query.where(Room.host_id == current_user.id)

    if status:
        query = query.where(Room.status == status.upper())
    if search:
        query = query.where(Room.name.ilike(f"%{search}%"))

    query = query.offset((page - 1) * limit).limit(limit)
    result = await db.execute(query)
    return [RoomOut.model_validate(r) for r in result.scalars().all()]


@router.get("/{room_id}", response_model=RoomOut)
async def get_room(room_id: str, current_user: CurrentUser, db: DB):
    result = await db.execute(select(Room).where(Room.id == room_id, Room.deleted_at.is_(None)))
    room = result.scalar_one_or_none()
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")
    return RoomOut.model_validate(room)


@router.patch("/{room_id}", response_model=RoomOut)
async def update_room(room_id: str, payload: RoomUpdate, current_user: CurrentHost, db: DB):
    result = await db.execute(select(Room).where(Room.id == room_id, Room.host_id == current_user.id))
    room = result.scalar_one_or_none()
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")
    for field, value in payload.model_dump(exclude_none=True).items():
        setattr(room, field, value)
    await db.commit()
    await db.refresh(room)
    return RoomOut.model_validate(room)


@router.delete("/{room_id}", status_code=204)
async def delete_room(room_id: str, current_user: CurrentHost, db: DB):
    result = await db.execute(select(Room).where(Room.id == room_id, Room.host_id == current_user.id))
    room = result.scalar_one_or_none()
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")
    room.deleted_at = datetime.now(timezone.utc)
    await db.commit()


# ── Invitations ──────────────────────────────────────────────────────────────

@router.post("/{room_id}/invite")
async def invite_participants(room_id: str, payload: InviteRequest, current_user: CurrentHost, db: DB, background_tasks: BackgroundTasks):
    result = await db.execute(select(Room).where(Room.id == room_id, Room.host_id == current_user.id))
    room = result.scalar_one_or_none()
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")

    created = []
    for email in payload.emails:
        # Check existing invitation
        existing = await db.execute(
            select(Invitation).where(Invitation.room_id == room_id, Invitation.email == email, Invitation.status == "PENDING")
        )
        if existing.scalar_one_or_none():
            continue

        inv = Invitation(
            id=str(uuid.uuid4()),
            room_id=room_id,
            email=email,
            token=secrets.token_urlsafe(32),
            invited_by=current_user.id,
            expires_at=datetime.now(timezone.utc) + timedelta(days=7),
        )
        db.add(inv)
        background_tasks.add_task(send_invitation_email, email=email, room_name=room.name, token=inv.token)
        created.append(email)

    await db.commit()
    return {"success": True, "invited": created}


@router.get("/{room_id}/invitations", response_model=List[InvitationOut])
async def list_invitations(room_id: str, current_user: CurrentHost, db: DB):
    result = await db.execute(select(Invitation).where(Invitation.room_id == room_id))
    return [InvitationOut.model_validate(i) for i in result.scalars().all()]


# ── Participants ──────────────────────────────────────────────────────────────

@router.get("/{room_id}/participants", response_model=List[ParticipantOut])
async def list_participants(room_id: str, current_user: CurrentUser, db: DB):
    result = await db.execute(select(RoomParticipant).where(RoomParticipant.room_id == room_id))
    return [ParticipantOut.model_validate(p) for p in result.scalars().all()]


@router.delete("/{room_id}/participants/{user_id}", status_code=204)
async def remove_participant(room_id: str, user_id: str, current_user: CurrentHost, db: DB):
    result = await db.execute(
        select(RoomParticipant).where(RoomParticipant.room_id == room_id, RoomParticipant.user_id == user_id)
    )
    participant = result.scalar_one_or_none()
    if not participant:
        raise HTTPException(status_code=404, detail="Participant not found")
    participant.status = "REMOVED"
    await db.commit()


@router.patch("/{room_id}/participants/{user_id}")
async def update_participant_status(room_id: str, user_id: str, status: str, current_user: CurrentHost, db: DB):
    result = await db.execute(
        select(RoomParticipant).where(RoomParticipant.room_id == room_id, RoomParticipant.user_id == user_id)
    )
    participant = result.scalar_one_or_none()
    if not participant:
        raise HTTPException(status_code=404, detail="Participant not found")
    participant.status = status.upper()
    await db.commit()
    return {"success": True}
