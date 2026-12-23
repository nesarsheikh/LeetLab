from datetime import datetime
from pydantic import BaseModel, ConfigDict


# Data required to create a playlist
class PlaylistCreate(BaseModel):
    name: str
    description: str | None = None


# Data required to update a playlist
class PlaylistUpdate(BaseModel):
    name: str | None = None
    description: str | None = None


# Data returned after creating or viewing a playlist
class PlaylistResponse(BaseModel):
    id: str
    user_id: str
    name: str
    description: str | None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
