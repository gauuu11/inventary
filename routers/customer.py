# routers/customer.py

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app import models, schemas

router = APIRouter(prefix="/customers", tags=["Customers"])

# Create Customer
@router.post("/")
def create_customer(customer: schemas.CustomerCreate, db: Session = Depends(get_db)):
    new_customer = models.Customer(**customer.dict())
    db.add(new_customer)
    db.commit()
    db.refresh(new_customer)
    return new_customer

# Get All Customers
@router.get("/")
def get_customers(db: Session = Depends(get_db)):
    return db.query(models.Customer).all()

# Delete Customer
@router.delete("/{id}")
def delete_customer(id: int, db: Session = Depends(get_db)):
    customer = db.query(models.Customer).filter(models.Customer.id == id).first()
    if customer:
        db.delete(customer)
        db.commit()
    return {"message": "Deleted"}