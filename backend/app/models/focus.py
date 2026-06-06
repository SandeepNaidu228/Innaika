import uuid
from datetime import datetime
from sqlalchemy import String, DateTime, ForeignKey, func, Integer, Boolean
from sqlalchemy.orm import Mapped, mapped_column
from app.database import Base


class FocusRecord(Base):
    __tablename__ = "focus_records"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id: Mapped[str] = mapped_column(String, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    personal_session_id: Mapped[str | None] = mapped_column(String, ForeignKey("personal_sessions.id", ondelete="CASCADE"), nullable=True, index=True)
    room_session_id: Mapped[str | None] = mapped_column(String, ForeignKey("room_sessions.id", ondelete="CASCADE"), nullable=True, index=True)
    focus_score: Mapped[int] = mapped_column(Integer, nullable=False)
    face_detected: Mapped[bool] = mapped_column(Boolean, default=False)
    eyes_open: Mapped[bool] = mapped_column(Boolean, default=False)
    head_direction: Mapped[str] = mapped_column(String(20), default="CENTER")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), index=True)
