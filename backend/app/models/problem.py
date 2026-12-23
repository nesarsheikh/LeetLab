import uuid
import enum
from datetime import datetime
from typing import Any

from sqlalchemy import String, Enum, DateTime, ForeignKey, JSON, Text, func
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


# Problem difficulty levels
class Difficulty(str, enum.Enum):
    EASY = "EASY"
    MEDIUM = "MEDIUM"
    HARD = "HARD"


# Problem database model
class Problem(Base):
    __tablename__ = "problems"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid.uuid4())
    )

    title: Mapped[str] = mapped_column(String(255), nullable=False)

    description: Mapped[str] = mapped_column(Text, nullable=False)

    difficulty: Mapped[Difficulty] = mapped_column(Enum(Difficulty), nullable=False)

    tags: Mapped[list] = mapped_column(JSON, nullable=False)

    user_id: Mapped[str] = mapped_column(
        String(36),
        ForeignKey("users.id", ondelete="CASCADE", onupdate="CASCADE"),
        nullable=False,
    )

    examples: Mapped[Any] = mapped_column(JSON, nullable=False)

    constraints: Mapped[str] = mapped_column(Text, nullable=False)

    hints: Mapped[str | None] = mapped_column(Text, nullable=True)

    editorial: Mapped[str | None] = mapped_column(Text, nullable=True)

    testcases: Mapped[list] = mapped_column(JSON, nullable=False)

    code_snippets: Mapped[Any] = mapped_column(JSON, nullable=False)

    reference_solutions: Mapped[Any] = mapped_column(JSON, nullable=False)

    created_at: Mapped[datetime] = mapped_column(
        DateTime, server_default=func.now(), nullable=False
    )

    updated_at: Mapped[datetime] = mapped_column(
        DateTime, server_default=func.now(), onupdate=func.now(), nullable=False
    )
