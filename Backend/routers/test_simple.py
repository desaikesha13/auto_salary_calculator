# Simple test endpoints to debug the issue
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app import models
from app.database import get_db
from app.auth import get_current_user, require_role

router = APIRouter()

# Test 1: No dependencies at all
@router.get("/test1")
def test_no_deps():
    return {"message": "Test 1: No dependencies - SUCCESS"}

# Test 2: Only database dependency
@router.get("/test2")
def test_db_only(db: Session = Depends(get_db)):
    count = db.query(models.Attendance).count()
    return {"message": f"Test 2: DB only - SUCCESS, {count} attendance records"}

# Test 3: With get_current_user
@router.get("/test3")
async def test_with_user(current_user: models.User = Depends(get_current_user)):
    return {"message": f"Test 3: With user - SUCCESS, user: {current_user.username}"}

# Test 4: With require_role
@router.get("/test4")
async def test_with_role(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_role([models.UserRole.ADMIN]))
):
    count = db.query(models.Attendance).count()
    return {"message": f"Test 4: With role check - SUCCESS, {count} records"}
