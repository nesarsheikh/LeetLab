from datetime import datetime

from pydantic import BaseModel, ConfigDict


class ProblemSolvedResponse(BaseModel):
    id: str
    user_id: str
    problem_id: str
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
