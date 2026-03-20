from sqlalchemy import Boolean, Column, Integer, String, DateTime, ForeignKey
from sqlalchemy.orm import relationship
import datetime

from database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    full_name = Column(String, nullable=True)
    phone = Column(String, nullable=True)
    role = Column(String, default="user") # 'user' or 'admin'
    location_data = Column(String, nullable=True) # Could be JSON string or simple text
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    notifications = relationship("Notification", back_populates="owner")

class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True)
    message = Column(String)
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    user_id = Column(Integer, ForeignKey("users.id"))

    owner = relationship("User", back_populates="notifications")

class Operation(Base):
    __tablename__ = "operations"

    id = Column(Integer, primary_key=True, index=True)
    operation_id = Column(String, unique=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    user_name = Column(String)
    user_phone = Column(String)
    location = Column(String)
    coordinates = Column(String, nullable=True)
    type = Column(String, default="Fire Emergency") # e.g. Building Fire, Gas Leak
    priority = Column(String, default="high") # critical, high, medium, low
    status = Column(String, default="new") # new, assigned, in-progress, completed
    assigned_unit = Column(String, default="Unassigned")
    reported_at = Column(DateTime, default=datetime.datetime.utcnow)

    reporter = relationship("User", backref="operations")
