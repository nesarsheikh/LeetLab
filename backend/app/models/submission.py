import uuid
from datetime import datetime
from typing import Any

from sqlalchemy import String, DateTime, ForeignKey, JSON, Text, func
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


# User code submission model
class Submission(Base):
    __tablename__ = "submissions"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid.uuid4())
    )

    user_id: Mapped[str] = mapped_column(
        String(36),
        ForeignKey("users.id", ondelete="CASCADE", onupdate="CASCADE"),
        nullable=False,
    )

    problem_id: Mapped[str] = mapped_column(
        String(36),
        ForeignKey("problems.id", ondelete="CASCADE", onupdate="CASCADE"),
        nullable=False,
    )

    source_code: Mapped[Any] = mapped_column(JSON, nullable=False)

    language: Mapped[str] = mapped_column(String(50), nullable=False)

    stdin: Mapped[str | None] = mapped_column(Text, nullable=True)

    stdout: Mapped[str | None] = mapped_column(Text, nullable=True)

    stderr: Mapped[str | None] = mapped_column(Text, nullable=True)

    compile_output: Mapped[str | None] = mapped_column(Text, nullable=True)

    status: Mapped[str] = mapped_column(String(100), nullable=False)

    memory: Mapped[str | None] = mapped_column(String(100), nullable=True)

    time: Mapped[str | None] = mapped_column(String(100), nullable=True)

    created_at: Mapped[datetime] = mapped_column(
        DateTime, server_default=func.now(), nullable=False
    )

    updated_at: Mapped[datetime] = mapped_column(
        DateTime, server_default=func.now(), onupdate=func.now(), nullable=False
    )
