from fastapi import APIRouter, HTTPException, BackgroundTasks
from sqlalchemy import select
from datetime import datetime, timezone, timedelta
import uuid

from app.core.deps import DB, CurrentUser, CurrentHost
from app.models.invitation import Invitation
from app.models.room import RoomParticipant, Room
from app.core.email import send_invitation_email

router = APIRouter(prefix="/invitations", tags=["invitations"])

@router.post("/{token}/accept", status_code=200)
async def accept_invitation(
    token: str,
    current_user: CurrentUser,
    db: DB
):
    result = await db.execute(
        select(Invitation)
        .join(Room, Room.id == Invitation.room_id)
        .where(
            Invitation.token == token,
            Invitation.status == "PENDING",
            Room.deleted_at.is_(None)
        )
    )

    invitation = result.scalar_one_or_none()

    if not invitation:
        raise HTTPException(
            status_code=404,
            detail="Invitation not found, invalid, expired, or room deleted."
        )

    now = datetime.now(timezone.utc)

    expiry = (
        invitation.expires_at.replace(tzinfo=timezone.utc)
        if invitation.expires_at.tzinfo is None
        else invitation.expires_at
    )

    if now > expiry:
        invitation.status = "EXPIRED"
        await db.commit()

        raise HTTPException(
            status_code=400,
            detail="This invitation has expired."
        )

    if current_user.email.lower() != invitation.email.lower():
        raise HTTPException(
            status_code=403,
            detail="This invitation was sent to a different email address."
        )

    existing_result = await db.execute(
        select(RoomParticipant).where(
            RoomParticipant.room_id == invitation.room_id,
            RoomParticipant.user_id == current_user.id
        )
    )

    existing_participant = existing_result.scalar_one_or_none()

    if existing_participant:
        invitation.status = "ACCEPTED"

        if not invitation.accepted_at:
            invitation.accepted_at = now

        await db.commit()

        return {
            "success": True,
            "message": "You are already a participant in this room."
        }

    participant = RoomParticipant(
        id=str(uuid.uuid4()),
        room_id=invitation.room_id,
        user_id=current_user.id,
        status="ACTIVE",
        joined_at=now
    )

    db.add(participant)

    invitation.status = "ACCEPTED"
    invitation.accepted_at = now

    await db.commit()

    return {
        "success": True,
        "message": "Invitation accepted successfully."
    }

@router.post("/{invitation_id}/resend", status_code=200)
async def resend_invitation(invitation_id: str, current_user: CurrentHost, db: DB, background_tasks: BackgroundTasks):
    result = await db.execute(
        select(Invitation).join(Room, Room.id == Invitation.room_id).where(
            Invitation.id == invitation_id,
            Room.host_id == current_user.id
        )
    )
    invitation = result.scalar_one_or_none()
    
    if not invitation:
        raise HTTPException(status_code=404, detail="Invitation not found or you do not have permission.")
        
    if invitation.status != "PENDING":
        raise HTTPException(status_code=400, detail="Only pending invitations can be resent.")
        
    # Fetch room name for the email
    room_result = await db.execute(select(Room).where(Room.id == invitation.room_id))
    room = room_result.scalar_one()
        
    invitation.expires_at = datetime.now(timezone.utc) + timedelta(days=7)
    invitation.sent_at = datetime.now(timezone.utc)
    await db.commit()
    
    background_tasks.add_task(send_invitation_email, email=invitation.email, room_name=room.name, token=invitation.token)
    
    return {"success": True, "message": "Invitation resent successfully."}


@router.delete("/{invitation_id}", status_code=204)
async def revoke_invitation(invitation_id: str, current_user: CurrentHost, db: DB):
    result = await db.execute(
        select(Invitation).join(Room, Room.id == Invitation.room_id).where(
            Invitation.id == invitation_id,
            Room.host_id == current_user.id
        )
    )
    invitation = result.scalar_one_or_none()
    
    if not invitation:
        raise HTTPException(status_code=404, detail="Invitation not found or you do not have permission.")
        
    if invitation.status != "PENDING":
        raise HTTPException(status_code=400, detail="Only pending invitations can be revoked.")
        
    invitation.status = "CANCELLED"
    await db.commit()
    
    return None
