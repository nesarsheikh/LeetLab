from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.core.config import settings
from app.core.code_executor import execute_code

from app.models.user import User
from app.models.problem import Problem
from app.models.submission import Submission
from app.models.problem_solved import ProblemSolved
from app.models.notification import Notification

from app.schemas.submission import SubmissionCreate, SubmissionResponse

router = APIRouter(prefix="/submissions", tags=["Submissions"])

SUPPORTED_LANGUAGES = {"python", "cpp", "java", "javascript", "c"}


@router.post("/", response_model=SubmissionResponse, status_code=201)
def create_submission(
    submission_data: SubmissionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # Public deployment par arbitrary code execution block rahega.
    if not settings.ENABLE_CODE_EXECUTION:
        raise HTTPException(
            status_code=503,
            detail="Code execution is temporarily unavailable on the public demo.",
        )

    problem = db.query(Problem).filter(Problem.id == submission_data.problem_id).first()

    if not problem:
        raise HTTPException(status_code=404, detail="Problem not found")

    language = submission_data.language.lower()

    if language not in SUPPORTED_LANGUAGES:
        raise HTTPException(
            status_code=400,
            detail="Unsupported programming language",
        )

    test_results = []
    error_messages = []
    final_status = "WRONG_ANSWER"
    total_time = 0.0

    for index, testcase in enumerate(problem.testcases or [], start=1):
        result = execute_code(
            source_code=submission_data.source_code,
            language=language,
            stdin=testcase["input"],
        )

        actual_output = result["stdout"].strip()
        expected_output = testcase["output"].strip()

        total_time += float(result["time"].replace(" s", ""))

        if result["status"] == "TIME_LIMIT_EXCEEDED":
            testcase_status = "TIME_LIMIT_EXCEEDED"
        elif result["status"] == "ERROR":
            testcase_status = "RUNTIME_ERROR"
        elif actual_output == expected_output:
            testcase_status = "ACCEPTED"
        else:
            testcase_status = "WRONG_ANSWER"

        if result["stderr"]:
            error_messages.append(result["stderr"])

        test_results.append(
            {
                "test_case": index,
                "input": testcase["input"],
                "expected_output": expected_output,
                "actual_output": actual_output,
                "status": testcase_status,
                "passed": testcase_status == "ACCEPTED",
            }
        )

        if testcase_status != "ACCEPTED":
            final_status = testcase_status
            break

    if test_results and all(item["passed"] for item in test_results):
        final_status = "ACCEPTED"

    new_submission = Submission(
        user_id=current_user.id,
        problem_id=problem.id,
        source_code=submission_data.source_code,
        language=language,
        stdin=submission_data.stdin,
        stdout="\n".join(item["actual_output"] for item in test_results),
        stderr="\n".join(error_messages),
        status=final_status,
        time=f"{total_time:.4f} s",
        memory=None,
    )

    db.add(new_submission)

    if final_status == "ACCEPTED":
        db.add(
            Notification(
                title="Submission Accepted!",
                message=f"Your solution for '{problem.title}' has been accepted.",
                type="SUCCESS",
                user_id=current_user.id,
            )
        )

        existing = (
            db.query(ProblemSolved)
            .filter(
                ProblemSolved.user_id == current_user.id,
                ProblemSolved.problem_id == problem.id,
            )
            .first()
        )

        if not existing:
            db.add(
                ProblemSolved(
                    user_id=current_user.id,
                    problem_id=problem.id,
                )
            )

            db.add(
                Notification(
                    title="Problem Solved!",
                    message=f"Congratulations! You solved '{problem.title}' for the first time.",
                    type="SUCCESS",
                    user_id=current_user.id,
                )
            )

    db.commit()
    db.refresh(new_submission)

    response = SubmissionResponse.model_validate(new_submission)

    return response.model_copy(update={"test_results": test_results})


@router.get("/my-submissions", response_model=list[SubmissionResponse])
def get_my_submissions(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return (
        db.query(Submission)
        .filter(Submission.user_id == current_user.id)
        .order_by(Submission.created_at.desc())
        .all()
    )


@router.get("/problem/{problem_id}/stats")
def get_problem_submission_stats(
    problem_id: str,
    db: Session = Depends(get_db),
):
    submissions = db.query(Submission).filter(Submission.problem_id == problem_id).all()

    total = len(submissions)
    accepted = sum(1 for item in submissions if item.status == "ACCEPTED")

    return {
        "total": total,
        "accepted": accepted,
        "success_rate": round((accepted / total) * 100, 2) if total else 0,
    }


@router.get("/problem/{problem_id}", response_model=list[SubmissionResponse])
def get_problem_submissions(
    problem_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return (
        db.query(Submission)
        .filter(
            Submission.problem_id == problem_id,
            Submission.user_id == current_user.id,
        )
        .order_by(Submission.created_at.desc())
        .all()
    )


@router.get("/{submission_id}", response_model=SubmissionResponse)
def get_submission_by_id(
    submission_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    submission = (
        db.query(Submission)
        .filter(
            Submission.id == submission_id,
            Submission.user_id == current_user.id,
        )
        .first()
    )

    if not submission:
        raise HTTPException(status_code=404, detail="Submission not found")

    return submission


@router.delete("/{submission_id}")
def delete_submission(
    submission_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    submission = (
        db.query(Submission)
        .filter(
            Submission.id == submission_id,
            Submission.user_id == current_user.id,
        )
        .first()
    )

    if not submission:
        raise HTTPException(status_code=404, detail="Submission not found")

    db.delete(submission)
    db.commit()

    return {"message": "Submission deleted successfully"}
