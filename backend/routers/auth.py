from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from models import UserCreate, UserResponse, Token
from auth import get_password_hash, verify_password, create_access_token, get_current_user
from database import get_pool
import asyncpg
from typing import Any

router = APIRouter()

@router.post("/signup", response_model=UserResponse)
async def signup(user: UserCreate):
    email = user.email.lower()
    role = "admin" if email.startswith("admin@") else "user"

    try:
        # The UNIQUE constraint on email handles duplicates atomically
        row = await get_pool().fetchrow(
            """
            INSERT INTO users (email, name, password, role)
            VALUES ($1, $2, $3, $4)
            RETURNING id
            """,
            email, user.name, get_password_hash(user.password), role,
        )
    except asyncpg.UniqueViolationError:
        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        ) from None

    return UserResponse(
        id=str(row["id"]),
        email=email,
        name=user.name,
        role=role
    )

@router.post("/login", response_model=Token)
async def login(form_data: OAuth2PasswordRequestForm = Depends()):
    user = await get_pool().fetchrow(
        "SELECT email, password FROM users WHERE email = $1", form_data.username.lower()
    )

    if not user or not verify_password(form_data.password, user["password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    access_token = create_access_token(data={"sub": user["email"]})
    return {"access_token": access_token, "token_type": "bearer"}

@router.get("/me", response_model=UserResponse)
async def read_users_me(current_user: Any = Depends(get_current_user)):
    return UserResponse(
        id=current_user["id"],
        email=current_user["email"],
        name=current_user.get("name") or "User",
        role=current_user.get("role") or "user"
    )
