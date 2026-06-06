import uuid
from datetime import datetime, date
from sqlalchemy import String, DateTime, ForeignKey, func, Integer, Numeric, Date
from sqlalchemy.orm import Mapped, mapped_column
from app.database import Base


class UserAnalytics(Base):
    __tablename__ = "user_analytics"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id: Mapped[str] = mapped_column(String, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    date: Mapped[date] = mapped_column(Date, nullable=False, index=True)
    average_focus: Mapped[float | None] = mapped_column(Numeric(5, 2), nullable=True)
    focus_hours: Mapped[float | None] = mapped_column(Numeric(6, 2), nullable=True)
    session_count: Mapped[int] = mapped_column(Integer, default=0)


class RoomAnalytics(Base):
    __tablename__ = "room_analytics"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    room_id: Mapped[str] = mapped_column(String, ForeignKey("rooms.id", ondelete="CASCADE"), nullable=False, index=True)
    date: Mapped[date] = mapped_column(Date, nullable=False, index=True)
    average_focus: Mapped[float | None] = mapped_column(Numeric(5, 2), nullable=True)
    participant_count: Mapped[int] = mapped_column(Integer, default=0)
    active_count: Mapped[int] = mapped_column(Integer, default=0)
    distracted_count: Mapped[int] = mapped_column(Integer, default=0)
