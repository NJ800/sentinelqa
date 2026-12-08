from fastapi import APIRouter, Depends, HTTPException, status
from typing import List, Any
from auth import get_current_user
from database import get_database
from models import QAResponse # used implicitly for counts if needed

router = APIRouter()

async def get_admin_user(current_user: Any = Depends(get_current_user)):
    if current_user.get("role") != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin privileges required"
        )
    return current_user

@router.get("/users")
async def get_all_users(admin_user: Any = Depends(get_admin_user)):
    db = get_database()
    # Fetch all users
    users_cursor = db.users.find({}, {"password": 0})
    users = await users_cursor.to_list(length=1000)
    
    # Calculate run counts
    for user in users:
        user["id"] = str(user["_id"])
        del user["_id"]
        run_count = await db.test_runs.count_documents({"user_id": user["id"]})
        user["total_runs"] = run_count
        
    return users
