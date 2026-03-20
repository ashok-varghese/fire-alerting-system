from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime

class NotificationBase(BaseModel):
    message: str
    is_read: bool = False

class NotificationCreate(NotificationBase):
    pass

class NotificationResponse(NotificationBase):
    id: int
    user_id: int
    created_at: datetime

    class Config:
        from_attributes = True

class UserBase(BaseModel):
    email: EmailStr
    full_name: Optional[str] = None
    phone: Optional[str] = None
    role: str = "user"
    location_data: Optional[str] = None

class UserCreate(UserBase):
    password: str

class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    phone: Optional[str] = None
    location_data: Optional[str] = None

class UserResponse(UserBase):
    id: int
    created_at: datetime
    notifications: List[NotificationResponse] = []

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str
    user_id: int
    role: str

class TokenData(BaseModel):
    email: Optional[str] = None

class OperationBase(BaseModel):
    type: str
    location: str
    coordinates: Optional[str] = None
    priority: str = "high"

class OperationCreate(OperationBase):
    pass

class OperationUpdate(BaseModel):
    status: Optional[str] = None
    assigned_unit: Optional[str] = None

class OperationResponse(OperationBase):
    id: int
    operation_id: str
    user_id: int
    user_name: str
    user_phone: Optional[str] = None
    status: str
    assigned_unit: str
    reported_at: datetime

    class Config:
        from_attributes = True
