from datetime import datetime
from typing import Optional
from pydantic import BaseModel


class PersonalSessionOut(BaseModel):
    id: str
    user_id: str
    status: str
    started_at: datetime
    ended_at: Optional[datetime]
    duration_seconds: Optional[int]
    average_focus: Optional[float]
    max_focus: Optional[int]
    min_focus: Optional[int]

    model_config = {"from_attributes": True}


class RoomSessionOut(BaseModel):
    id: str
    room_id: str
    host_id: str
    status: str
    started_at: Optional[datetime]
    ended_at: Optional[datetime]
    participant_count: int
    average_focus: Optional[float]
    created_at: datetime

    model_config = {"from_attributes": True}


class FocusRecordCreate(BaseModel):
    session_id: Optional[str] = None
    room_session_id: Optional[str] = None
    focus_score: int
    face_detected: bool
    eyes_open: bool
    head_direction: str = "CENTER"


class FocusRecordOut(BaseModel):
    id: str
    focus_score: int
    face_detected: bool
    eyes_open: bool
    head_direction: str
    created_at: datetime

    model_config = {"from_attributes": True}


class NotificationOut(BaseModel):
    id: str
    user_id: str
    type: str
    title: str
    message: str
    is_read: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class SettingsOut(BaseModel):
    id: str
    user_id: str
    focus_threshold: int
    warning_threshold: int
    notifications_enabled: bool
    email_notifications: bool
    theme: str

    model_config = {"from_attributes": True}


class SettingsUpdate(BaseModel):
    focus_threshold: Optional[int] = None
    warning_threshold: Optional[int] = None
    notifications_enabled: Optional[bool] = None
    email_notifications: Optional[bool] = None
    theme: Optional[str] = None


class PersonalAnalyticsOut(BaseModel):
    average_focus: float
    focus_hours: float
    session_count: int
    period: str


class RoomAnalyticsOut(BaseModel):
    average_focus: float
    participants: int
    active_participants: int
    distracted_count: int
    attendance_rate: float
