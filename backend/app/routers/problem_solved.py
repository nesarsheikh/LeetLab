from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.models.problem_solved import ProblemSolved
from app.schemas.problem_solved import ProblemSolvedResponse

router = APIRouter(prefix="/problems-solved", tags=["Problems Solved"])


@router.get("/my-solved", response_model=list[ProblemSolvedResponse])
def get_my_solved_problems(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    solved_problems = (
        db.query(ProblemSolved)
        .filter(ProblemSolved.user_id == current_user.id)
        .order_by(ProblemSolved.created_at.desc())
        .all()
    )

    return solved_problems


@router.get("/count")
def get_solved_problems_count(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    total_solved = (
        db.query(ProblemSolved).filter(ProblemSolved.user_id == current_user.id).count()
    )

    return {"total_solved": total_solved}
