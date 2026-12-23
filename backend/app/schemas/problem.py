from datetime import datetime
from pydantic import BaseModel, ConfigDict

from app.models.problem import Difficulty


# Example input/output schema
class ProblemExample(BaseModel):
    input: str
    output: str
    explanation: str | None = None


# Problem creation request
class ProblemCreate(BaseModel):
    title: str
    description: str
    difficulty: Difficulty
    tags: list[str]
    examples: list[ProblemExample]
    constraints: str
    hints: str | None = None
    editorial: str | None = None
    testcases: list[dict]
    code_snippets: dict
    reference_solutions: dict


# Problem response
class ProblemResponse(BaseModel):
    id: str
    title: str
    description: str
    difficulty: Difficulty
    tags: list[str]
    user_id: str
    examples: list[ProblemExample]
    constraints: str
    hints: str | None
    editorial: str | None
    testcases: list[dict]
    code_snippets: dict
    reference_solutions: dict
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


# Problem update request
class ProblemUpdate(BaseModel):
    title: str | None = None
    description: str | None = None
    difficulty: Difficulty | None = None
    tags: list[str] | None = None
    examples: list[ProblemExample] | None = None
    constraints: str | None = None
    hints: str | None = None
    editorial: str | None = None
    testcases: list[dict] | None = None
    code_snippets: dict | None = None
    reference_solutions: dict | None = None
