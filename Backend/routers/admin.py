from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List
from datetime import date
from app import models, schemas
from app.database import get_db
from app.auth import get_current_user, require_role, get_password_hash
from app.email_utils import send_salary_email, send_test_email, send_bulk_salary_emails
from app.pdf_generator import generate_salary_receipt_pdf, save_salary_receipt_locally

router = APIRouter()

# Create new user (Admin only)
@router.post("/users", response_model=schemas.UserResponse)
def create_user(
    user: schemas.UserCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_role([models.UserRole.ADMIN]))
):
    existing_user = db.query(models.User).filter(models.User.username == user.username).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Username already exists")
    
    existing_email = db.query(models.User).filter(models.User.email == user.email).first()
    if existing_email:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    db_user = models.User(
        username=user.username,
        email=user.email,
        hashed_password=get_password_hash(user.password),
        role=user.role
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

# Update user (Admin only)
@router.put("/users/{user_id}", response_model=schemas.UserResponse)
def update_user(
    user_id: int,
    user_update: schemas.UserCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_role([models.UserRole.ADMIN]))
):
    db_user = db.query(models.User).filter(models.User.id == user_id).first()
    if not db_user:
        raise HTTPException(status_code=404, detail="User not found")
    
    db_user.username = user_update.username
    db_user.email = user_update.email
    if user_update.password:
        db_user.hashed_password = get_password_hash(user_update.password)
    db_user.role = user_update.role
    
    db.commit()
    db.refresh(db_user)
    return db_user

# Delete user (Admin only)
@router.delete("/users/{user_id}")
def delete_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_role([models.UserRole.ADMIN]))
):
    db_user = db.query(models.User).filter(models.User.id == user_id).first()
    if not db_user:
        raise HTTPException(status_code=404, detail="User not found")
    
    db.delete(db_user)
    db.commit()
    return {"message": "User deleted successfully"}

# Get all users (Admin only)
@router.get("/users", response_model=List[schemas.UserResponse])
def get_all_users(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_role([models.UserRole.ADMIN]))
):
    users = db.query(models.User).all()
    return users

# Get all attendance records (Admin/HR only)
@router.get("/attendance")
def get_all_attendance(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_role([models.UserRole.ADMIN, models.UserRole.HR]))
):
    attendances = db.query(models.Attendance).order_by(models.Attendance.date.desc()).all()
    return [
        {
            "id": att.id,
            "employee_id": att.employee_id,
            "date": str(att.date),
            "check_in_time": att.check_in_time.isoformat() if att.check_in_time else None,
            "check_out_time": att.check_out_time.isoformat() if att.check_out_time else None,
            "total_hours": att.total_hours
        }
        for att in attendances
    ]

# Get all salary records (Admin/HR only)
@router.get("/salary/all")
def get_all_salaries(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_role([models.UserRole.ADMIN, models.UserRole.HR]))
):
    salaries = db.query(models.Salary).order_by(models.Salary.year.desc(), models.Salary.month.desc()).all()
    return [
        {
            "id": sal.id,
            "employee_id": sal.employee_id,
            "month": sal.month,
            "year": sal.year,
            "total_hours": sal.total_hours,
            "total_salary": sal.total_salary,
            "status": sal.status.value if hasattr(sal.status, 'value') else str(sal.status),
            "calculated_at": sal.calculated_at.isoformat()
        }
        for sal in salaries
    ]


# Calculate or Recalculate monthly salary
@router.post("/salary/calculate/{employee_id}/{month}/{year}", response_model=schemas.SalaryResponse)
def calculate_monthly_salary(
    employee_id: int,
    month: int,
    year: int,
    force_recalculate: bool = False,
    background_tasks: BackgroundTasks = None,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_role([models.UserRole.ADMIN, models.UserRole.HR]))
):
    """
    Calculate monthly salary with option to recalculate
    force_recalculate: If True, updates existing salary record
    """
    if month < 1 or month > 12:
        raise HTTPException(status_code=400, detail="Invalid month")
    
    employee = db.query(models.Employee).filter(models.Employee.id == employee_id).first()
    if not employee:
        raise HTTPException(status_code=404, detail="Employee not found")
    
    # Check existing salary
    existing_salary = db.query(models.Salary).filter(
        models.Salary.employee_id == employee_id,
        models.Salary.month == month,
        models.Salary.year == year
    ).first()
    
    # Get attendance records
    start_date = date(year, month, 1)
    if month < 12:
        end_date = date(year, month + 1, 1)
    else:
        end_date = date(year + 1, 1, 1)
    
    attendances = db.query(models.Attendance).filter(
        models.Attendance.employee_id == employee_id,
        models.Attendance.date >= start_date,
        models.Attendance.date < end_date,
        models.Attendance.check_out_time.isnot(None)
    ).all()
    
    total_hours = sum(att.total_hours for att in attendances)
    total_salary = total_hours * employee.hourly_rate
    
    # Recalculate existing or create new
    if existing_salary:
        if not force_recalculate:
            raise HTTPException(
                status_code=400, 
                detail="Salary already calculated. Use force_recalculate=true to update"
            )
        
        # Update existing record
        existing_salary.total_hours = round(total_hours, 2)
        existing_salary.total_salary = round(total_salary, 2)
        existing_salary.status = models.SalaryStatus.PENDING
        db.commit()
        db.refresh(existing_salary)
        
        # Generate PDF receipt
        pdf_buffer = generate_salary_receipt_pdf(
            employee_name=employee.full_name,
            employee_id=employee.id,
            department=employee.department,
            month=month,
            year=year,
            total_hours=existing_salary.total_hours,
            hourly_rate=employee.hourly_rate,
            total_salary=existing_salary.total_salary,
            salary_id=existing_salary.id,
            status=existing_salary.status.value
        )
        
        # Optional: Save PDF locally for backup
        save_salary_receipt_locally(pdf_buffer, employee.id, month, year)
        
        # Send email with PDF attachment
        if background_tasks:
            pdf_filename = f"salary_receipt_{employee.id}_{month}_{year}.pdf"
            background_tasks.add_task(
                send_salary_email,
                employee.user.email,
                employee.full_name,
                month,
                year,
                existing_salary.total_hours,
                existing_salary.total_salary,
                pdf_buffer,
                pdf_filename
            )
        
        return existing_salary
    else:
        # Create new record
        db_salary = models.Salary(
            employee_id=employee_id,
            month=month,
            year=year,
            total_hours=round(total_hours, 2),
            total_salary=round(total_salary, 2),
            status=models.SalaryStatus.PENDING
        )
        db.add(db_salary)
        db.commit()
        db.refresh(db_salary)
        
        # Generate PDF receipt
        pdf_buffer = generate_salary_receipt_pdf(
            employee_name=employee.full_name,
            employee_id=employee.id,
            department=employee.department,
            month=month,
            year=year,
            total_hours=db_salary.total_hours,
            hourly_rate=employee.hourly_rate,
            total_salary=db_salary.total_salary,
            salary_id=db_salary.id,
            status=db_salary.status.value
        )
        
        # Optional: Save PDF locally for backup
        save_salary_receipt_locally(pdf_buffer, employee.id, month, year)
        
        # Send email with PDF attachment
        if background_tasks:
            pdf_filename = f"salary_receipt_{employee.id}_{month}_{year}.pdf"
            background_tasks.add_task(
                send_salary_email,
                employee.user.email,
                employee.full_name,
                month,
                year,
                db_salary.total_hours,
                db_salary.total_salary,
                pdf_buffer,
                pdf_filename
            )
        
        return db_salary

# Calculate salaries for all employees (Month-end automation)
@router.post("/salary/calculate-all/{month}/{year}")
def calculate_all_salaries(
    month: int,
    year: int,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_role([models.UserRole.ADMIN]))
):
    """Calculate salaries for all employees at month-end and send emails with PDF attachments"""
    employees = db.query(models.Employee).all()
    calculated = 0
    skipped = 0
    errors = []
    email_batch = []
    
    for employee in employees:
        try:
            # Get attendance records
            start_date = date(year, month, 1)
            if month < 12:
                end_date = date(year, month + 1, 1)
            else:
                end_date = date(year + 1, 1, 1)
            
            attendances = db.query(models.Attendance).filter(
                models.Attendance.employee_id == employee.id,
                models.Attendance.date >= start_date,
                models.Attendance.date < end_date,
                models.Attendance.check_out_time.isnot(None)
            ).all()
            
            total_hours = sum(att.total_hours for att in attendances)
            total_salary = total_hours * employee.hourly_rate
            
            # Check existing
            existing_salary = db.query(models.Salary).filter(
                models.Salary.employee_id == employee.id,
                models.Salary.month == month,
                models.Salary.year == year
            ).first()
            
            if existing_salary:
                skipped += 1
                continue
            
            # Create salary record
            db_salary = models.Salary(
                employee_id=employee.id,
                month=month,
                year=year,
                total_hours=round(total_hours, 2),
                total_salary=round(total_salary, 2),
                status=models.SalaryStatus.PENDING
            )
            db.add(db_salary)
            db.commit()
            db.refresh(db_salary)
            
            # Generate PDF
            pdf_buffer = generate_salary_receipt_pdf(
                employee_name=employee.full_name,
                employee_id=employee.id,
                department=employee.department,
                month=month,
                year=year,
                total_hours=db_salary.total_hours,
                hourly_rate=employee.hourly_rate,
                total_salary=db_salary.total_salary,
                salary_id=db_salary.id,
                status=db_salary.status.value
            )
            
            # Save PDF locally
            save_salary_receipt_locally(pdf_buffer, employee.id, month, year)
            
            # Prepare email data
            email_batch.append({
                'to_email': employee.user.email,
                'employee_name': employee.full_name,
                'month': month,
                'year': year,
                'total_hours': db_salary.total_hours,
                'total_salary': db_salary.total_salary,
                'pdf_attachment': pdf_buffer,
                'pdf_filename': f"salary_receipt_{employee.id}_{month}_{year}.pdf"
            })
            
            calculated += 1
            
        except Exception as e:
            errors.append(f"Employee {employee.id}: {str(e)}")
    
    # Send all emails in background
    if email_batch:
        background_tasks.add_task(send_bulk_salary_emails, email_batch)
    
    return {
        "message": "Bulk salary calculation completed",
        "month": month,
        "year": year,
        "total_employees": len(employees),
        "calculated": calculated,
        "skipped": skipped,
        "emails_queued": len(email_batch),
        "errors": errors
    }

# Get salary records for an employee
@router.get("/salary/{employee_id}", response_model=List[schemas.SalaryResponse])
def get_employee_salaries(
    employee_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    salaries = db.query(models.Salary).filter(
        models.Salary.employee_id == employee_id
    ).order_by(models.Salary.year.desc(), models.Salary.month.desc()).all()
    return salaries

# Mark salary as paid (Admin only)
@router.put("/salary/{salary_id}/mark-paid", response_model=schemas.SalaryResponse)
def mark_salary_paid(
    salary_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_role([models.UserRole.ADMIN]))
):
    salary = db.query(models.Salary).filter(models.Salary.id == salary_id).first()
    if not salary:
        raise HTTPException(status_code=404, detail="Salary record not found")
    
    salary.status = models.SalaryStatus.PAID
    db.commit()
    db.refresh(salary)
    return salary

# Get all pending salaries
@router.get("/salary/pending/all", response_model=List[schemas.SalaryResponse])
def get_pending_salaries(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_role([models.UserRole.ADMIN, models.UserRole.HR]))
):
    salaries = db.query(models.Salary).filter(
        models.Salary.status == models.SalaryStatus.PENDING
    ).all()
    return salaries

# Dashboard stats
@router.get("/dashboard/stats")
def get_dashboard_stats(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_role([models.UserRole.ADMIN, models.UserRole.HR]))
):
    total_employees = db.query(models.Employee).count()
    total_users = db.query(models.User).count()
    pending_salaries = db.query(models.Salary).filter(
        models.Salary.status == models.SalaryStatus.PENDING
    ).count()
    
    today = date.today()
    checked_in_today = db.query(models.Attendance).filter(
        models.Attendance.date == today,
        models.Attendance.check_in_time.isnot(None)
    ).count()
    
    return {
        "total_employees": total_employees,
        "total_users": total_users,
        "pending_salaries": pending_salaries,
        "checked_in_today": checked_in_today
    }

# Test email configuration
@router.post("/test-email")
def test_email_config(
    email: str,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_role([models.UserRole.ADMIN]))
):
    """Test email configuration by sending a test email"""
    success = send_test_email(email)
    if success:
        return {"message": f"Test email sent successfully to {email}"}
    else:
        raise HTTPException(status_code=500, detail="Failed to send email. Check logs and configuration.")

# Mark attendance for specific employee (Admin/HR only)
@router.post("/attendance/mark/{employee_id}")
def mark_employee_attendance(
    employee_id: int,
    action: str,  # "check-in" or "check-out"
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_role([models.UserRole.ADMIN, models.UserRole.HR]))
):
    """Admin/HR can mark attendance for any employee"""
    from datetime import datetime
    
    # Verify employee exists
    employee = db.query(models.Employee).filter(models.Employee.id == employee_id).first()
    if not employee:
        raise HTTPException(status_code=404, detail="Employee not found")
    
    today = date.today()
    attendance = db.query(models.Attendance).filter(
        models.Attendance.employee_id == employee_id,
        models.Attendance.date == today
    ).first()
    
    current_time = datetime.now()
    
    if action == "check-in":
        if attendance and attendance.check_in_time:
            raise HTTPException(status_code=400, detail="Employee already checked in today")
        
        if attendance:
            attendance.check_in_time = current_time
        else:
            attendance = models.Attendance(
                employee_id=employee_id,
                date=today,
                check_in_time=current_time,
                total_hours=0.0
            )
            db.add(attendance)
        
        db.commit()
        db.refresh(attendance)
        return {
            "message": "Employee checked in successfully",
            "employee_id": employee_id,
            "check_in_time": current_time.isoformat()
        }
    
    elif action == "check-out":
        if not attendance or not attendance.check_in_time:
            raise HTTPException(status_code=400, detail="Employee not checked in yet")
        
        if attendance.check_out_time:
            raise HTTPException(status_code=400, detail="Employee already checked out today")
        
        attendance.check_out_time = current_time
        time_diff = current_time - attendance.check_in_time
        attendance.total_hours = time_diff.total_seconds() / 3600
        
        db.commit()
        db.refresh(attendance)
        return {
            "message": "Employee checked out successfully",
            "employee_id": employee_id,
            "check_out_time": current_time.isoformat(),
            "total_hours": attendance.total_hours
        }
    
    else:
        raise HTTPException(status_code=400, detail="Invalid action. Use 'check-in' or 'check-out'")

# Get today's attendance for all employees (for UI status display)
@router.get("/attendance/today")
def get_today_attendance_all(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_role([models.UserRole.ADMIN, models.UserRole.HR]))
):
    """Get today's attendance status for all employees"""
    today = date.today()
    attendances = db.query(models.Attendance).filter(
        models.Attendance.date == today
    ).all()
    
    return [
        {
            "id": att.id,
            "employee_id": att.employee_id,
            "date": str(att.date),
            "check_in_time": att.check_in_time.isoformat() if att.check_in_time else None,
            "check_out_time": att.check_out_time.isoformat() if att.check_out_time else None,
            "total_hours": att.total_hours
        }
        for att in attendances
    ]