from fastapi import APIRouter
from sqlalchemy import select, func

from app.core.deps import DB, CurrentHost
from app.models.room import Room, RoomParticipant

router = APIRouter(prefix="/host", tags=["host"])


@router.get("/dashboard")
async def host_dashboard(current_user: CurrentHost, db: DB):
    rooms_result = await db.execute(
        select(func.count(Room.id)).where(Room.host_id == current_user.id, Room.deleted_at.is_(None))
    )
    rooms_created = rooms_result.scalar() or 0

    active_result = await db.execute(
        select(func.count(Room.id)).where(
            Room.host_id == current_user.id,
            Room.status == "ACTIVE",
            Room.deleted_at.is_(None),
        )
    )
    active_rooms = active_result.scalar() or 0

    # Count unique participants across host's rooms
    rooms_q = await db.execute(
        select(Room.id).where(Room.host_id == current_user.id, Room.deleted_at.is_(None))
    )
    room_ids = [r for r in rooms_q.scalars().all()]
    participants = 0
    if room_ids:
        p_result = await db.execute(
            select(func.count(RoomParticipant.id)).where(RoomParticipant.room_id.in_(room_ids))
        )
        participants = p_result.scalar() or 0

    return {
        "success": True,
        "data": {
            "roomsCreated": rooms_created,
            "activeRooms": active_rooms,
            "participants": participants,
        },
    }
