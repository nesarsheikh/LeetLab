from datetime import datetime
from pydantic import BaseModel, ConfigDict


class DiscussionCreate(BaseModel):
    problem_id: str
    content: str


class DiscussionResponse(BaseModel):
    id: str
    content: str
    user_id: str
    problem_id: str
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
