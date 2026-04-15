from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime, date, time, timedelta
from typing import List
import os
from dotenv import load_dotenv
from app import models, schemas
from app.database import get_db
from app.auth import get_current_user, require_role

load_dotenv()

router = APIRouter()

# Office configuration
OFFICE_CLOSING_TIME = os.getenv("OFFICE_CLOSING_TIME", "18:00")

def calculate_hours(check_in: datetime, check_out: datetime) -> float:
    """Calculate hours between check-in and check-out"""
    duration = check_out - check_in
    hours = duration.total_seconds() / 3600
    return round(hours, 2)

def format_hours_to_time(decimal_hours: float) -> str:
    """
    Convert decimal hours to HH:MM format
    Example: 4.82 hours → "4:49"
    """
    hours = int(decimal_hours)
    minutes = int((decimal_hours - hours) * 60)
    return f"{hours}:{minutes:02d}"

def format_hours_detailed(decimal_hours: float) -> str:
    """
    Convert decimal hours to detailed format
    Example: 4.82 hours → "4h 49m"
    """
    hours = int(decimal_hours)
    minutes = int((decimal_hours - hours) * 60)
    seconds = int(((decimal_hours - hours) * 60 - minutes) * 60)
    
    if seconds > 0:
        return f"{hours}h {minutes}m {seconds}s"
    else:
        return f"{hours}h {minutes}m"

def get_office_closing_datetime(check_in_date: date) -> datetime:
    """Get office closing time for a given date"""
    closing_hour, closing_minute = map(int, OFFICE_CLOSING_TIME.split(":"))
    return datetime.combine(check_in_date, time(closing_hour, closing_minute))

@router.post("/fingerprint-scan", response_model=schemas.AttendanceResponse)
def fingerprint_scan(
    scan_data: schemas.CheckIn,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """
    Single fingerprint door scan - handles multiple scans throughout the day
    Logic: 
    - First scan of day → Check-In
    - Any subsequent scan → Updates Check-Out time and recalculates hours
    - Last scan of day = Final check-out time
    
    This handles:
    - Going out for lunch (scan out, scan back in)
    - Going to meetings
    - Multiple exits during the day
    """
    employee = db.query(models.Employee).filter(
        models.Employee.id == scan_data.employee_id
    ).first()
    
    if not employee:
        raise HTTPException(status_code=404, detail="Employee not found")
    
    today = date.today()
    current_time = datetime.now()
    
    existing_attendance = db.query(models.Attendance).filter(
        models.Attendance.employee_id == scan_data.employee_id,
        models.Attendance.date == today
    ).first()
    
    # Case 1: First scan of the day - Check-In
    if not existing_attendance or not existing_attendance.check_in_time:
        if existing_attendance:
            existing_attendance.check_in_time = current_time
            db.commit()
            db.refresh(existing_attendance)
            return existing_attendance
        else:
            new_attendance = models.Attendance(
                employee_id=scan_data.employee_id,
                date=today,
                check_in_time=current_time,
                total_hours=0.0
            )
            db.add(new_attendance)
            db.commit()
            db.refresh(new_attendance)
            return new_attendance
    
    # Case 2: Subsequent scans - Update Check-Out time
    # This handles multiple exits (lunch, meetings, etc.)
    # The last scan of the day will be the final check-out
    existing_attendance.check_out_time = current_time
    existing_attendance.total_hours = calculate_hours(
        existing_attendance.check_in_time, 
        existing_attendance.check_out_time
    )
    
    db.commit()
    db.refresh(existing_attendance)
    
    return existing_attendance

@router.post("/auto-checkout-missed")
def auto_checkout_missed(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_role([models.UserRole.ADMIN]))
):
    """
    Automatically check out employees who forgot to check out
    Uses office closing time as check-out time
    Run this as a scheduled job at end of day
    """
    today = date.today()
    
    # Find all attendances with check-in but no check-out
    missed_checkouts = db.query(models.Attendance).filter(
        models.Attendance.date == today,
        models.Attendance.check_in_time.isnot(None),
        models.Attendance.check_out_time.is_(None)
    ).all()
    
    closing_time = get_office_closing_datetime(today)
    updated_count = 0
    
    for attendance in missed_checkouts:
        attendance.check_out_time = closing_time
        attendance.total_hours = calculate_hours(
            attendance.check_in_time,
            attendance.check_out_time
        )
        updated_count += 1
    
    db.commit()
    
    return {
        "message": f"Auto check-out completed for {updated_count} employees",
        "closing_time_used": OFFICE_CLOSING_TIME,
        "employees_updated": updated_count
    }

@router.get("/attendance/{employee_id}", response_model=List[schemas.AttendanceResponse])
def get_attendance(
    employee_id: int,
    month: int = None,
    year: int = None,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """Get attendance records for an employee"""
    query = db.query(models.Attendance).filter(
        models.Attendance.employee_id == employee_id
    )
    
    if month and year:
        query = query.filter(
            models.Attendance.date >= date(year, month, 1)
        )
        if month < 12:
            query = query.filter(models.Attendance.date < date(year, month + 1, 1))
        else:
            query = query.filter(models.Attendance.date < date(year + 1, 1, 1))
    
    attendances = query.order_by(models.Attendance.date.desc()).all()
    return attendances

@router.get("/attendance/formatted/{employee_id}")
def get_attendance_formatted(
    employee_id: int,
    month: int = None,
    year: int = None,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """Get attendance records with formatted time display"""
    query = db.query(models.Attendance).filter(
        models.Attendance.employee_id == employee_id
    )
    
    if month and year:
        query = query.filter(
            models.Attendance.date >= date(year, month, 1)
        )
        if month < 12:
            query = query.filter(models.Attendance.date < date(year, month + 1, 1))
        else:
            query = query.filter(models.Attendance.date < date(year + 1, 1, 1))
    
    attendances = query.order_by(models.Attendance.date.desc()).all()
    
    # Format the response
    formatted_data = []
    for att in attendances:
        hours = int(att.total_hours)
        minutes = int((att.total_hours - hours) * 60)
        
        formatted_data.append({
            "id": att.id,
            "employee_id": att.employee_id,
            "date": att.date,
            "check_in_time": att.check_in_time,
            "check_out_time": att.check_out_time,
            "total_hours_formatted": f"{hours}:{minutes:02d}",
            "total_hours_text": f"{hours}h {minutes}m"
        })
    
    return formatted_data

@router.get("/attendance/today/{employee_id}", response_model=schemas.AttendanceResponse)
def get_today_attendance(
    employee_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """Get today's attendance status for an employee"""
    today = date.today()
    attendance = db.query(models.Attendance).filter(
        models.Attendance.employee_id == employee_id,
        models.Attendance.date == today
    ).first()
    
    if not attendance:
        raise HTTPException(status_code=404, detail="No attendance record for today")
    
    return attendance

@router.get("/attendance/daily-summary/{date_str}")
def get_daily_summary(
    date_str: str,  # Format: YYYY-MM-DD
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_role([models.UserRole.ADMIN, models.UserRole.HR]))
):
    """Get daily attendance summary for all employees"""
    try:
        target_date = datetime.strptime(date_str, "%Y-%m-%d").date()
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid date format. Use YYYY-MM-DD")
    
    attendances = db.query(models.Attendance).filter(
        models.Attendance.date == target_date
    ).all()
    
    total_employees = db.query(models.Employee).count()
    checked_in = len([a for a in attendances if a.check_in_time])
    checked_out = len([a for a in attendances if a.check_out_time])
    
    return {
        "date": date_str,
        "total_employees": total_employees,
        "checked_in": checked_in,
        "checked_out": checked_out,
        "not_checked_in": total_employees - checked_in,
        "forgot_checkout": checked_in - checked_out
    }

@router.get("/attendance/scan-history/{employee_id}/{date_str}")
def get_scan_history(
    employee_id: int,
    date_str: str,  # Format: YYYY-MM-DD
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """
    Get scan history showing how check-out time was updated throughout the day
    Useful for tracking multiple scans (lunch breaks, meetings, etc.)
    """
    try:
        target_date = datetime.strptime(date_str, "%Y-%m-%d").date()
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid date format. Use YYYY-MM-DD")
    
    attendance = db.query(models.Attendance).filter(
        models.Attendance.employee_id == employee_id,
        models.Attendance.date == target_date
    ).first()
    
    if not attendance:
        raise HTTPException(status_code=404, detail="No attendance record for this date")
    
    return {
        "employee_id": employee_id,
        "date": date_str,
        "check_in_time": attendance.check_in_time,
        "final_check_out_time": attendance.check_out_time,
        "total_hours": attendance.total_hours,
        "note": "Last scan of the day is recorded as final check-out time"
    }