from fastapi import APIRouter, Depends, HTTPException, status
from typing import Any
from auth import get_current_user
from database import get_pool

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
    # One query with the run count per user (no password column)
    rows = await get_pool().fetch(
        """
        SELECT u.id, u.email, u.name, u.role, count(r.id)::int AS total_runs
        FROM users u
        LEFT JOIN test_runs r ON r.user_id = u.id
        GROUP BY u.id
        ORDER BY u.created_at
        LIMIT 1000
        """
    )
    return [{**dict(r), "id": str(r["id"])} for r in rows]
