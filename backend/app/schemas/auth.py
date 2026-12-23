from pydantic import BaseModel, EmailStr, Field


# Login request
class UserLogin(BaseModel):
    email: EmailStr
    password: str


# Login response
class TokenResponse(BaseModel):
    access_token: str
    token_type: str


# Change password request
class ChangePassword(BaseModel):
    current_password: str
    new_password: str = Field(min_length=8, max_length=128)
