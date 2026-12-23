from pydantic import BaseModel, EmailStr, ConfigDict


# Data required when creating a user
class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str


# Data required when updating a user profile
class UserUpdate(BaseModel):
    name: str | None = None
    email: EmailStr | None = None
    image: str | None = None


# Data returned to the user
class UserResponse(BaseModel):
    id: str
    name: str | None
    email: EmailStr
    image: str | None
    role: str

    model_config = ConfigDict(from_attributes=True)
