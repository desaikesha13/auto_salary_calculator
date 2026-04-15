from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import date
from app import models, schemas
from app.database import get_db
from app.auth import get_current_user, require_role

router = APIRouter()

# HR can view all employees
@router.get("/hr/employees", response_model=List[schemas.EmployeeResponse])
def hr_get_all_employees(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_role([models.UserRole.HR, models.UserRole.ADMIN]))
):
    employees = db.query(models.Employee).all()
    return employees

# HR can view employee attendance
@router.get("/hr/attendance/{employee_id}", response_model=List[schemas.AttendanceResponse])
def hr_get_employee_attendance(
    employee_id: int,
    month: int = None,
    year: int = None,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_role([models.UserRole.HR, models.UserRole.ADMIN]))
):
    query = db.query(models.Attendance).filter(
        models.Attendance.employee_id == employee_id
    )
    
    if month and year:
        start_date = date(year, month, 1)
        if month < 12:
            end_date = date(year, month + 1, 1)
        else:
            end_date = date(year + 1, 1, 1)
        query = query.filter(
            models.Attendance.date >= start_date,
            models.Attendance.date < end_date
        )
    
    attendances = query.all()
    return attendances

# HR can view all salaries
@router.get("/hr/salaries", response_model=List[schemas.SalaryResponse])
def hr_get_all_salaries(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_role([models.UserRole.HR, models.UserRole.ADMIN]))
):
    salaries = db.query(models.Salary).order_by(
        models.Salary.year.desc(), 
        models.Salary.month.desc()
    ).all()
    return salaries

# HR can view pending salaries
@router.get("/hr/salaries/pending", response_model=List[schemas.SalaryResponse])
def hr_get_pending_salaries(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_role([models.UserRole.HR, models.UserRole.ADMIN]))
):
    salaries = db.query(models.Salary).filter(
        models.Salary.status == models.SalaryStatus.PENDING
    ).all()
    return salaries

# HR dashboard
@router.get("/hr/dashboard")
def hr_dashboard(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_role([models.UserRole.HR, models.UserRole.ADMIN]))
):
    total_employees = db.query(models.Employee).count()
    pending_salaries_count = db.query(models.Salary).filter(
        models.Salary.status == models.SalaryStatus.PENDING
    ).count()
    
    today = date.today()
    checked_in_today = db.query(models.Attendance).filter(
        models.Attendance.date == today,
        models.Attendance.check_in_time.isnot(None)
    ).count()
    
    return {
        "total_employees": total_employees,
        "pending_salaries": pending_salaries_count,
        "checked_in_today": checked_in_today,
        "hr_name": current_user.username
    }