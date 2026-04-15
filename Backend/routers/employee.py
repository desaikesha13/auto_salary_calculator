from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app import models, schemas
from app.database import get_db
from app.auth import get_current_user, require_role

router = APIRouter()

# Get all employees (HR and Admin only)
@router.get("/employees", response_model=List[schemas.EmployeeResponse])
def get_all_employees(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_role([models.UserRole.ADMIN, models.UserRole.HR]))
):
    employees = db.query(models.Employee).all()
    return employees

# Get specific employee details
@router.get("/employees/{employee_id}", response_model=schemas.EmployeeResponse)
def get_employee(
    employee_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    employee = db.query(models.Employee).filter(models.Employee.id == employee_id).first()
    if not employee:
        raise HTTPException(status_code=404, detail="Employee not found")
    return employee

# Create new employee (Admin and HR only)
@router.post("/employees", response_model=schemas.EmployeeResponse)
def create_employee(
    employee: schemas.EmployeeCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_role([models.UserRole.ADMIN, models.UserRole.HR]))
):
    # Check if user exists
    user = db.query(models.User).filter(models.User.id == employee.user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Check if employee profile already exists for this user
    existing_employee = db.query(models.Employee).filter(
        models.Employee.user_id == employee.user_id
    ).first()
    if existing_employee:
        raise HTTPException(status_code=400, detail="Employee profile already exists for this user")
    
    # Create employee
    db_employee = models.Employee(**employee.dict())
    db.add(db_employee)
    db.commit()
    db.refresh(db_employee)
    return db_employee

# Update employee details (Admin and HR only)
@router.put("/employees/{employee_id}", response_model=schemas.EmployeeResponse)
def update_employee(
    employee_id: int,
    employee_update: schemas.EmployeeCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_role([models.UserRole.ADMIN, models.UserRole.HR]))
):
    db_employee = db.query(models.Employee).filter(models.Employee.id == employee_id).first()
    if not db_employee:
        raise HTTPException(status_code=404, detail="Employee not found")
    
    # Update employee fields
    for key, value in employee_update.dict().items():
        setattr(db_employee, key, value)
    
    db.commit()
    db.refresh(db_employee)
    return db_employee

# Delete employee (Admin only)
@router.delete("/employees/{employee_id}")
def delete_employee(
    employee_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_role([models.UserRole.ADMIN]))
):
    db_employee = db.query(models.Employee).filter(models.Employee.id == employee_id).first()
    if not db_employee:
        raise HTTPException(status_code=404, detail="Employee not found")
    
    db.delete(db_employee)
    db.commit()
    return {"message": "Employee deleted successfully"}