from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import hash_password, verify_password, create_access_token
from app.core.dependencies import get_current_user

from app.models.user import User
from app.models.notification import Notification

from app.schemas.user import UserCreate
from app.schemas.auth import UserLogin, ChangePassword

router = APIRouter(prefix="/auth", tags=["Authentication"])


# User Registration
@router.post("/register", status_code=status.HTTP_201_CREATED)
def register_user(user_data: UserCreate, db: Session = Depends(get_db)):
    existing_user = db.query(User).filter(User.email == user_data.email).first()

    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="Email already registered"
        )

    hashed_password = hash_password(user_data.password)

    new_user = User(
        name=user_data.name, email=user_data.email, password=hashed_password
    )

    db.add(new_user)
    db.flush()

    # Create automatic welcome notification
    welcome_notification = Notification(
        title="Welcome to LeetLab!",
        message=f"Welcome {new_user.name}! Start solving problems and improve your coding skills.",
        type="SUCCESS",
        user_id=new_user.id,
    )

    db.add(welcome_notification)
    db.commit()
    db.refresh(new_user)

    return {
        "message": "User registered successfully",
        "user": {"id": new_user.id, "name": new_user.name, "email": new_user.email},
    }


# User Login
@router.post("/login")
def login_user(user_data: UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == user_data.email).first()

    if not user or not verify_password(user_data.password, user.password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password"
        )

    access_token = create_access_token(data={"sub": user.id})

    return {"access_token": access_token, "token_type": "bearer"}


# Change Password
@router.post("/change-password")
def change_password(
    password_data: ChangePassword,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if not verify_password(password_data.current_password, current_user.password):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Current password is incorrect",
        )

    current_user.password = hash_password(password_data.new_password)

    db.commit()

    return {"message": "Password changed successfully"}
