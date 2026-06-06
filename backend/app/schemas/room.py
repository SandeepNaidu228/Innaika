from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, EmailStr


class RoomCreate(BaseModel):
    name: str
    description: Optional[str] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None


class RoomUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None


class RoomOut(BaseModel):
    id: str
    host_id: str
    name: str
    description: Optional[str]
    status: str
    start_date: Optional[datetime]
    end_date: Optional[datetime]
    created_at: datetime

    model_config = {"from_attributes": True}


class InviteRequest(BaseModel):
    emails: List[EmailStr]


class InvitationOut(BaseModel):
    id: str
    room_id: str
    email: str
    status: str
    sent_at: datetime
    accepted_at: Optional[datetime]
    expires_at: datetime

    model_config = {"from_attributes": True}


class ParticipantOut(BaseModel):
    id: str
    room_id: str
    user_id: str
    status: str
    joined_at: Optional[datetime]
    last_seen: Optional[datetime]

    model_config = {"from_attributes": True}
