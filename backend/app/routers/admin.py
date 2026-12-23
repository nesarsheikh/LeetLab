from typing import Literal

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_admin_user

from app.models.user import User
from app.models.problem import Problem
from app.models.submission import Submission
from app.models.problem_solved import ProblemSolved

router = APIRouter(prefix="/admin", tags=["Admin"])


class RoleUpdate(BaseModel):
    role: Literal["ADMIN", "USER"]


# Get platform statistics
@router.get("/stats")
def get_platform_stats(
    db: Session = Depends(get_db), current_admin: User = Depends(get_admin_user)
):
    return {
        "total_users": db.query(User).count(),
        "total_admins": db.query(User).filter(User.role == "ADMIN").count(),
        "total_problems": db.query(Problem).count(),
        "total_submissions": db.query(Submission).count(),
        "total_solved": db.query(ProblemSolved).count(),
    }


# Get all users
@router.get("/users")
def get_all_users(
    db: Session = Depends(get_db), current_admin: User = Depends(get_admin_user)
):
    users = db.query(User).order_by(User.created_at.desc()).all()

    return [
        {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "image": user.image,
            "role": user.role,
            "created_at": user.created_at,
        }
        for user in users
    ]


# Get one user
@router.get("/users/{user_id}")
def get_user_by_id(
    user_id: str,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_admin_user),
):
    user = db.query(User).filter(User.id == user_id).first()

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    return {
        "id": user.id,
        "name": user.name,
        "email": user.email,
        "image": user.image,
        "role": user.role,
        "created_at": user.created_at,
    }


# Update user role
@router.put("/users/{user_id}/role")
def update_user_role(
    user_id: str,
    role_data: RoleUpdate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_admin_user),
):
    if user_id == current_admin.id:
        raise HTTPException(status_code=400, detail="You cannot change your own role")

    user = db.query(User).filter(User.id == user_id).first()

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    user.role = role_data.role
    db.commit()
    db.refresh(user)

    return {
        "message": "User role updated successfully",
        "id": user.id,
        "name": user.name,
        "role": user.role,
    }


# Delete user
@router.delete("/users/{user_id}")
def delete_user(
    user_id: str,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_admin_user),
):
    if user_id == current_admin.id:
        raise HTTPException(
            status_code=400, detail="Admin cannot delete their own account"
        )

    user = db.query(User).filter(User.id == user_id).first()

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    db.delete(user)
    db.commit()

    return {"message": "User deleted successfully"}
