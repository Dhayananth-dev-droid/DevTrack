
from database import engine, get_db
from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm
from pydantic import BaseModel, EmailStr
from security import (
    create_access_token,
    get_current_user,
    hash_password,
    verify_password,
)
from sqlalchemy import text
from sqlalchemy.orm import Session

# Initialize FastAPI
app = FastAPI(title="DevTrack API")


# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Request Models
class UserRegister(BaseModel):
    username: str
    email: EmailStr
    password: str


class UserLogin(BaseModel):
    email: EmailStr
    password: str


# Home Route
@app.get("/")
def home():
    return {
        "message": "Welcome to DevTrack!",
        "status": "Backend is running"
    }


# Backend Health Check
@app.get("/health")
def health_check():
    return {"status": "healthy"}


# Database Health Check
@app.get("/db-health")
def database_health():
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))

        return {
            "status": "connected",
            "database": "DevTrack",
            "message": "Database connection successful!"
        }

    except Exception:  # noqa: BLE001
        raise HTTPException(
            status_code=503,
            detail="Database connection failed"
        )


# Get All Users
@app.get("/users")
def get_users(db: Session = Depends(get_db)):  # noqa: B008
    result = db.execute(
        text("SELECT id, username, created_at FROM users")
    )

    users = result.mappings().all()

    return {
        "count": len(users),
        "users": [dict(user) for user in users]
    }


# User Registration
@app.post("/register")
def register_user(
    user: UserRegister,
    db: Session = Depends(get_db)  # noqa: B008
):
    hashed_password = hash_password(user.password)

    try:
        result = db.execute(
            text("""
                INSERT INTO users (username, email, password_hash)
                VALUES (:username, :email, :password_hash)
                RETURNING id, username, email, created_at
            """),
            {
                "username": user.username,
                "email": user.email,
                "password_hash": hashed_password
            }
        )

        new_user = result.mappings().one()
        db.commit()

        return {
            "message": "User registered successfully!",
            "user": dict(new_user)
        }

    except Exception:  # noqa: BLE001
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Username or email may already exist."
        )


# User Login
@app.post("/login")
def login_user(
    form_data: OAuth2PasswordRequestForm = Depends(),  # noqa: B008
    db: Session = Depends(get_db)  # noqa: B008
):
    result = db.execute(
        text("""
            SELECT id, username, email, password_hash
            FROM users
            WHERE email = :email
        """),
        {"email": form_data.username}
    )

    existing_user = result.mappings().first()

    if (
        not existing_user
        or not verify_password(
            form_data.password,
            existing_user["password_hash"]
        )
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    access_token = create_access_token(
        data={"sub": str(existing_user["id"])}
    )

    return {
        "access_token": access_token,
        "token_type": "bearer"
    }


# Get Authenticated User Profile
@app.get("/profile")
def get_profile(
    user_id: str = Depends(get_current_user),
    db: Session = Depends(get_db)  # noqa: B008
):
    result = db.execute(
        text("""
            SELECT id, username, email, created_at
            FROM users
            WHERE id = :user_id
        """),
        {"user_id": user_id}
    )

    user = result.mappings().first()

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    return {
        "message": "Authenticated successfully!",
        "profile": dict(user)
    }
