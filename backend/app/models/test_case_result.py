import uuid
from datetime import datetime

from sqlalchemy import String, DateTime, ForeignKey, Text, Integer, Boolean, Index, func
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


# Individual test case result model
class TestCaseResult(Base):
    __tablename__ = "test_case_results"

    __table_args__ = (Index("ix_test_case_results_submission_id", "submission_id"),)

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid.uuid4())
    )

    submission_id: Mapped[str] = mapped_column(
        String(36),
        ForeignKey("submissions.id", ondelete="CASCADE", onupdate="CASCADE"),
        nullable=False,
    )

    test_case: Mapped[int] = mapped_column(Integer, nullable=False)

    passed: Mapped[bool] = mapped_column(Boolean, nullable=False)

    stdout: Mapped[str | None] = mapped_column(Text, nullable=True)

    expected: Mapped[str] = mapped_column(Text, nullable=False)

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
