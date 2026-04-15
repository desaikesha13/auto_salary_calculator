# Temporary test endpoint to debug the issue
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app import models
from app.database import get_db
from app.auth import require_role

router = APIRouter()

@router.get("/test-attendance")
def test_attendance(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_role([models.UserRole.ADMIN, models.UserRole.HR]))
):
    """Test endpoint without response model"""
    try:
        attendances = db.query(models.Attendance).limit(1).all()
        if not attendances:
            return {"message": "No attendance records found"}
        
        att = attendances[0]
        return {
            "id": att.id,
            "employee_id": att.employee_id,
            "date": str(att.date),
            "check_in_time": str(att.check_in_time) if att.check_in_time else None,
            "check_out_time": str(att.check_out_time) if att.check_out_time else None,
            "total_hours": att.total_hours
        }
    except Exception as e:
        return {"error": str(e), "type": str(type(e))}
