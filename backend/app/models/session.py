import uuid
from datetime import datetime
from sqlalchemy import String, DateTime, ForeignKey, func, Integer, Numeric
from sqlalchemy.orm import Mapped, mapped_column
from app.database import Base


class PersonalSession(Base):
    __tablename__ = "personal_sessions"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id: Mapped[str] = mapped_column(String, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    status: Mapped[str] = mapped_column(String(20), default="ACTIVE", nullable=False)
    started_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), index=True)
    ended_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    duration_seconds: Mapped[int | None] = mapped_column(Integer, nullable=True)
    average_focus: Mapped[float | None] = mapped_column(Numeric(5, 2), nullable=True)
    max_focus: Mapped[int | None] = mapped_column(Integer, nullable=True)
    min_focus: Mapped[int | None] = mapped_column(Integer, nullable=True)


class RoomSession(Base):
    __tablename__ = "room_sessions"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    room_id: Mapped[str] = mapped_column(String, ForeignKey("rooms.id", ondelete="CASCADE"), nullable=False, index=True)
    host_id: Mapped[str] = mapped_column(String, ForeignKey("users.id"), nullable=False, index=True)
    status: Mapped[str] = mapped_column(String(20), default="SCHEDULED", nullable=False)
    started_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    ended_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    participant_count: Mapped[int] = mapped_column(Integer, default=0)
    average_focus: Mapped[float | None] = mapped_column(Numeric(5, 2), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class ParticipantRoomSession(Base):
    __tablename__ = "participant_room_sessions"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    room_session_id: Mapped[str] = mapped_column(String, ForeignKey("room_sessions.id", ondelete="CASCADE"), nullable=False, index=True)
    user_id: Mapped[str] = mapped_column(String, ForeignKey("users.id"), nullable=False, index=True)
    joined_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    left_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    attendance_duration: Mapped[int | None] = mapped_column(Integer, nullable=True)
    average_focus: Mapped[float | None] = mapped_column(Numeric(5, 2), nullable=True)
    max_focus: Mapped[int | None] = mapped_column(Integer, nullable=True)
    min_focus: Mapped[int | None] = mapped_column(Integer, nullable=True)
