from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from models import UserCreate, UserResponse, Token
from auth import get_password_hash, verify_password, create_access_token, get_current_user
from database import get_database
from pymongo.errors import DuplicateKeyError
from typing import Any

router = APIRouter()

@router.post("/signup", response_model=UserResponse)
async def signup(user: UserCreate):
    db = get_database()
    existing_user = await db.users.find_one({"email": user.email.lower()}) # Fallback check safely
    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )
    
    user_dict = user.model_dump()
    user_dict["email"] = user_dict["email"].lower()
    user_dict["password"] = get_password_hash(user_dict["password"])
    if user_dict["email"].startswith("admin@"):
        user_dict["role"] = "admin"
    else:
        user_dict["role"] = "user"
    
    try:
        result = await db.users.insert_one(user_dict)
    except DuplicateKeyError:
        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )
    
    return UserResponse(
        id=str(result.inserted_id),
        email=user.email,
        name=user.name,
        role=user_dict["role"]
    )

@router.post("/login", response_model=Token)
async def login(form_data: OAuth2PasswordRequestForm = Depends()):
    db = get_database()
    user = await db.users.find_one({"email": form_data.username.lower()})
    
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
        id=str(current_user["_id"]),
        email=current_user["email"],
        name=current_user.get("name", "User"),
        role=current_user.get("role", "user")
    )
