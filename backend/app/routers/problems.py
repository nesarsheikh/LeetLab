
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_admin_user
from app.models.problem import Problem
from app.models.user import User
from app.schemas.problem import ProblemCreate, ProblemResponse, ProblemUpdate

router = APIRouter(prefix="/problems", tags=["Problems"])


# Create Problem - Admin Only
@router.post("/", response_model=ProblemResponse, status_code=status.HTTP_201_CREATED)
def create_problem(
    problem_data: ProblemCreate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_admin_user),
):
    new_problem = Problem(
        **problem_data.model_dump(),
        user_id=current_admin.id
    )

    db.add(new_problem)
    db.commit()
    db.refresh(new_problem)

    return new_problem


# Get All Problems - Public
@router.get("/", response_model=list[ProblemResponse])
def get_all_problems(db: Session = Depends(get_db)):
    return db.query(Problem).all()


# Get Single Problem - Public
@router.get("/{problem_id}", response_model=ProblemResponse)
def get_problem(problem_id: str, db: Session = Depends(get_db)):
    problem = db.query(Problem).filter(Problem.id == problem_id).first()

    if not problem:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Problem not found"
        )

    return problem


# Update Problem - Admin Only
@router.put("/{problem_id}", response_model=ProblemResponse)
def update_problem(
    problem_id: str,
    problem_data: ProblemUpdate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_admin_user),
):
    problem = db.query(Problem).filter(Problem.id == problem_id).first()

    if not problem:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Problem not found"
        )

    update_data = problem_data.model_dump(exclude_unset=True)

    for key, value in update_data.items():
        setattr(problem, key, value)

    db.commit()
    db.refresh(problem)

    return problem


# Delete Problem - Admin Only
@router.delete("/{problem_id}")
def delete_problem(
    problem_id: str,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_admin_user),
):
    problem = db.query(Problem).filter(Problem.id == problem_id).first()

    if not problem:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Problem not found"
        )

    db.delete(problem)
    db.commit()

    return {"message": "Problem deleted successfully"}
