from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app.models import Supplier   # ✅ FIXED
from app.schemas import SupplierCreate, SupplierResponse  # ✅ FIXED

router = APIRouter(
    prefix="/suppliers",
    tags=["Suppliers"]
)

# ✅ Create Supplier
@router.post("/", response_model=SupplierResponse)
def create_supplier(supplier: SupplierCreate, db: Session = Depends(get_db)):
    new_supplier = Supplier(**supplier.dict())

    db.add(new_supplier)
    db.commit()
    db.refresh(new_supplier)

    return new_supplier


# ✅ Get All Suppliers
@router.get("/", response_model=List[SupplierResponse])
def get_suppliers(db: Session = Depends(get_db)):
    return db.query(Supplier).all()


# ✅ Get Single Supplier
@router.get("/{supplier_id}", response_model=SupplierResponse)
def get_supplier(supplier_id: int, db: Session = Depends(get_db)):
    supplier = db.query(Supplier).filter(Supplier.id == supplier_id).first()

    if not supplier:
        raise HTTPException(status_code=404, detail="Supplier not found")

    return supplier


# ✅ Update Supplier
@router.put("/{supplier_id}", response_model=SupplierResponse)
def update_supplier(supplier_id: int, updated_data: SupplierCreate, db: Session = Depends(get_db)):
    supplier = db.query(Supplier).filter(Supplier.id == supplier_id).first()

    if not supplier:
        raise HTTPException(status_code=404, detail="Supplier not found")

    for key, value in updated_data.dict().items():
        setattr(supplier, key, value)

    db.commit()
    db.refresh(supplier)

    return supplier


# ✅ Delete Supplier
@router.delete("/{supplier_id}")
def delete_supplier(supplier_id: int, db: Session = Depends(get_db)):
    supplier = db.query(Supplier).filter(Supplier.id == supplier_id).first()

    if not supplier:
        raise HTTPException(status_code=404, detail="Supplier not found")

    db.delete(supplier)
    db.commit()

    return {"message": "Supplier deleted successfully"}