from datetime import datetime

from pydantic import BaseModel, ConfigDict


# Data required to add a problem to a playlist
class ProblemInPlaylistCreate(BaseModel):
    problem_id: str


# Data returned after adding a problem
class ProblemInPlaylistResponse(BaseModel):
    id: str
    playlist_id: str
    problem_id: str
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
