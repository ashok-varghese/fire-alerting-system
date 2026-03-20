from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
import datetime
import uuid

import models, schemas, database
from routers.users import get_current_user

router = APIRouter()

def generate_operation_id():
    now = datetime.datetime.utcnow()
    # Simple ID format: ER-YYYY-UUID
    h = str(uuid.uuid4().hex)
    short_uuid = (h[0] + h[1] + h[2] + h[3]).upper()
    return f"ER-{now.year}-{short_uuid}"

@router.get("/operations", response_model=List[schemas.OperationResponse])
def read_all_operations(skip: int = 0, limit: int = 100, db: Session = Depends(database.get_db), current_user: models.User = Depends(get_current_user)):
    # Assuming only admins should see all, but for simplicity we return all
    operations = db.query(models.Operation).order_by(models.Operation.reported_at.desc()).offset(skip).limit(limit).all()
    return operations

@router.get("/operations/me", response_model=List[schemas.OperationResponse])
def read_my_operations(skip: int = 0, limit: int = 100, db: Session = Depends(database.get_db), current_user: models.User = Depends(get_current_user)):
    operations = db.query(models.Operation).filter(models.Operation.user_id == current_user.id).order_by(models.Operation.reported_at.desc()).offset(skip).limit(limit).all()
    return operations

@router.post("/operations", response_model=schemas.OperationResponse)
def create_operation(operation: schemas.OperationCreate, db: Session = Depends(database.get_db), current_user: models.User = Depends(get_current_user)):
    # Find user profile phone conceptually.
    
    db_operation = models.Operation(
        operation_id=generate_operation_id(),
        user_id=current_user.id,
        user_name=current_user.full_name or current_user.email,
        user_phone=current_user.phone or "Not Provided",
        location=operation.location,
        coordinates=operation.coordinates,
        type=operation.type,
        priority=operation.priority,
        status="new",
        assigned_unit="Unassigned"
    )
    db.add(db_operation)
    db.commit()
    db.refresh(db_operation)
    return db_operation

@router.put("/operations/{operation_id}", response_model=schemas.OperationResponse)
def update_operation(operation_id: str, operation_update: schemas.OperationUpdate, db: Session = Depends(database.get_db), current_user: models.User = Depends(get_current_user)):
    db_operation = db.query(models.Operation).filter(models.Operation.operation_id == operation_id).first()
    if not db_operation:
        raise HTTPException(status_code=404, detail="Operation not found")
    
    if operation_update.status is not None:
        db_operation.status = operation_update.status
    if operation_update.assigned_unit is not None:
        db_operation.assigned_unit = operation_update.assigned_unit
        
    db.commit()
    db.refresh(db_operation)
    return db_operation
