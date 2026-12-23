from fastapi import APIRouter, Depends, HTTPException, status, Body
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user

from app.models.user import User
from app.models.problem import Problem
from app.models.discussion import Discussion

from app.schemas.discussion import (
    DiscussionCreate,
    DiscussionResponse,
)

router = APIRouter(prefix="/discussions", tags=["Discussions"])


# Create a new discussion comment
@router.post(
    "/",
    response_model=DiscussionResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_discussion(
    discussion_data: DiscussionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    problem = db.query(Problem).filter(Problem.id == discussion_data.problem_id).first()

    if not problem:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Problem not found",
        )

    content = discussion_data.content.strip()

    if not content:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Comment cannot be empty",
        )

    new_discussion = Discussion(
        content=content,
        user_id=current_user.id,
        problem_id=discussion_data.problem_id,
    )

    db.add(new_discussion)
    db.commit()
    db.refresh(new_discussion)

    return new_discussion


# Get all discussions for a problem
@router.get(
    "/{problem_id}",
    response_model=list[DiscussionResponse],
)
def get_problem_discussions(
    problem_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    problem = db.query(Problem).filter(Problem.id == problem_id).first()

    if not problem:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Problem not found",
        )

    discussions = (
        db.query(Discussion)
        .filter(Discussion.problem_id == problem_id)
        .order_by(Discussion.created_at.desc())
        .all()
    )

    return discussions


# Edit your own discussion comment
@router.put(
    "/{discussion_id}",
    response_model=DiscussionResponse,
)
def update_discussion(
    discussion_id: str,
    content: str = Body(..., embed=True),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    discussion = (
        db.query(Discussion)
        .filter(
            Discussion.id == discussion_id,
            Discussion.user_id == current_user.id,
        )
        .first()
    )

    if not discussion:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Discussion not found or you are not allowed to edit it",
        )

    content = content.strip()

    if not content:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Comment cannot be empty",
        )

    discussion.content = content

    db.commit()
    db.refresh(discussion)

    return discussion


# Delete your own discussion comment
@router.delete("/{discussion_id}")
def delete_discussion(
    discussion_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    discussion = (
        db.query(Discussion)
        .filter(
            Discussion.id == discussion_id,
            Discussion.user_id == current_user.id,
        )
        .first()
    )

    if not discussion:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Discussion not found or you are not allowed to delete it",
        )

    db.delete(discussion)
    db.commit()

    return {"message": "Discussion deleted successfully"}
