from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict


class SubmissionCreate(BaseModel):
    problem_id: str
    source_code: str
    language: str
    stdin: str | None = None


class SubmissionResponse(BaseModel):
    id: str
    user_id: str
    problem_id: str
    source_code: Any
    language: str
    stdin: str | None = None
    stdout: str | None = None
    stderr: str | None = None
    compile_output: str | None = None
    status: str
    memory: str | None = None
    time: str | None = None
    test_results: list[dict[str, Any]] | None = None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
