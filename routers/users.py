from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from passlib.context import CryptContext

from app.models import User
from app.schemas import UserCreate, UserLogin, UserUpdate, UserResponse
from app.database import get_db

router = APIRouter()
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


# =========================
# SIGNUP
# =========================
@router.post("/signup")
def signup(user: UserCreate, db: Session = Depends(get_db)):
    existing_user = db.query(User).filter(
        (User.email == user.email) | (User.mobile == user.phone)
    ).first()

    if existing_user:
        raise HTTPException(status_code=400, detail="User already exists")

    safe_password = user.password.encode('utf-8')[:72]
    hashed_password = pwd_context.hash(safe_password)

    new_user = User(
        first_name=user.firstName,
        last_name=user.lastName,
        email=user.email,
        mobile=user.phone,
        password=hashed_password
    )

    try:
        db.add(new_user)
        db.commit()
        db.refresh(new_user)
        return {"message": "Signup successful"}

    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=400, detail="User already exists")


# LOGIN
# LOGIN
from app.auth import create_access_token

@router.post("/login")
def login(data: UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == data.email).first()

    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")

    safe_password = data.password.encode('utf-8')[:72]
    pwd_context.verify(safe_password, user.password)

    if not pwd_context.verify(safe_password, user.password):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    # Create JWT token
    access_token = create_access_token(data={"sub": user.email})

    return {
        "access_token": access_token,
        "token_type": "bearer"
    }


# GET USERS
@router.get("/users", response_model=list[UserResponse])
def get_users(db: Session = Depends(get_db)):
    return db.query(User).all()


# GET USER BY ID
@router.get("/users/{user_id}", response_model=UserResponse)
def get_user(user_id: int, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    return user


# UPDATE USER
@router.put("/users/{user_id}", response_model=UserResponse)
def update_user(user_id: int, updated: UserUpdate, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    if updated.first_name:
        user.first_name = updated.first_name

    if updated.last_name:
        user.last_name = updated.last_name

    if updated.email:
        user.email = updated.email

    if updated.phone:
        user.mobile = updated.phone

    if updated.password:
        safe_password = updated.password[:72]
        user.password = pwd_context.hash(safe_password)

    try:
        db.commit()
        db.refresh(user)
        return user

    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=400, detail="Email or phone already in use")


# DELETE USER
@router.delete("/users/{user_id}")
def delete_user(user_id: int, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    db.delete(user)
    db.commit()

    return {"message": "User deleted successfully"}