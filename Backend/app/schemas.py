from pydantic import BaseModel, EmailStr
from datetime import datetime, date
from typing import Optional
from app.models import UserRole, SalaryStatus

# User Schemas
class UserCreate(BaseModel):
    username: str
    email: EmailStr
    password: str
    role: UserRole

class UserResponse(BaseModel):
    id: int
    username: str
    email: str
    role: UserRole
    
    class Config:
        from_attributes = True

# Employee Schemas
class EmployeeCreate(BaseModel):
    user_id: int
    full_name: str
    department: str
    hourly_rate: float
    join_date: date

class EmployeeResponse(BaseModel):
    id: int
    user_id: int
    full_name: str
    department: str
    hourly_rate: float
    join_date: date
    
    class Config:
        from_attributes = True

# Attendance Schemas
class CheckIn(BaseModel):
    employee_id: int

class CheckOut(BaseModel):
    employee_id: int

class AttendanceResponse(BaseModel):
    id: int
    employee_id: int
    date: date
    check_in_time: Optional[datetime]
    check_out_time: Optional[datetime]
    total_hours: float
    
    class Config:
        from_attributes = True

# Salary Schemas
class SalaryResponse(BaseModel):
    id: int
    employee_id: int
    month: int
    year: int
    total_hours: float
    total_salary: float
    status: SalaryStatus
    calculated_at: datetime
    
    class Config:
        from_attributes = True

# Authentication Schemas
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None
    role: Optional[str] = None