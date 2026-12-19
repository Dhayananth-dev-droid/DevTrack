from database import engine, get_db
from fastapi import Depends, FastAPI, HTTPException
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

app = FastAPI(title="DevTrack API")

class UserRegister(BaseModel):
    username: str
    email: EmailStr
    password: str


@app.get("/")
def home():
    return {
        "message": "Welcome to DevTrack!",
        "status": "Backend is running"
    }


@app.get("/health")
def health_check():
    return {"status": "healthy"}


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

    except Exception as error:  # noqa: BLE001
        return {
            "status": "error",
            "message": str(error)
        }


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



@app.post("/register")
def register_user(user: UserRegister, db: Session = Depends(get_db)):  # noqa: B008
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


class UserLogin(BaseModel):
    email: EmailStr
    password: str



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

    if not existing_user or not verify_password(
        form_data.password,
        existing_user["password_hash"]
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

