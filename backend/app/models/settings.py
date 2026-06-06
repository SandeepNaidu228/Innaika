import uuid
from datetime import datetime
from sqlalchemy import String, DateTime, ForeignKey, func, Boolean, Integer
from sqlalchemy.orm import Mapped, mapped_column
from app.database import Base


class UserSettings(Base):
    __tablename__ = "settings"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id: Mapped[str] = mapped_column(String, ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    focus_threshold: Mapped[int] = mapped_column(Integer, default=40)
    warning_threshold: Mapped[int] = mapped_column(Integer, default=30)
    notifications_enabled: Mapped[bool] = mapped_column(Boolean, default=True)
    email_notifications: Mapped[bool] = mapped_column(Boolean, default=True)
    theme: Mapped[str] = mapped_column(String(20), default="SYSTEM")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
