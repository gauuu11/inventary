from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app import models, schemas

router = APIRouter(prefix="/purchase", tags=["Purchase"])


# =========================
# CREATE PURCHASE
# =========================
@router.post("/", status_code=status.HTTP_201_CREATED)
def create_purchase(purchase: schemas.PurchaseCreate, db: Session = Depends(get_db)):

    if purchase.quantity <= 0:
        raise HTTPException(status_code=400, detail="Quantity must be greater than 0")

    if purchase.purchase_price <= 0:
        raise HTTPException(status_code=400, detail="Purchase price must be greater than 0")

    total = purchase.quantity * purchase.purchase_price

    # ✅ CHECK SUPPLIER EXISTS
    supplier = db.query(models.Supplier).filter(
        models.Supplier.id == purchase.supplier_id
    ).first()

    if not supplier:
        raise HTTPException(status_code=404, detail="Supplier not found")

    # ✅ CREATE PURCHASE
    new_purchase = models.Purchase(
        product_id=purchase.product_id,
        supplier_id=purchase.supplier_id,   # ✅ UPDATED
        quantity=purchase.quantity,
        purchase_price=purchase.purchase_price,
        total_price=total
    )

    db.add(new_purchase)

    # =========================
    # 🔥 STOCK INTEGRATION
    # =========================
    stock = db.query(models.Stock).filter(
        models.Stock.product_id == purchase.product_id
    ).first()

    if stock:
        stock.quantity += purchase.quantity
    else:
        stock = models.Stock(
            product_id=purchase.product_id,
            quantity=purchase.quantity,
            supplier=supplier.name   # ✅ store readable name
        )
        db.add(stock)

    # =========================
    # COMMIT
    # =========================
    db.commit()
    db.refresh(new_purchase)

    return {
        "message": "Purchase created successfully",
        "data": new_purchase
    }


# =========================
# GET ALL PURCHASES
# =========================
@router.get("/", status_code=status.HTTP_200_OK)
def get_all_purchases(db: Session = Depends(get_db)):

    purchases = db.query(models.Purchase).all()

    return {
        "message": "Purchases retrieved successfully",
        "data": purchases
    }


# =========================
# GET SINGLE PURCHASE
# =========================
@router.get("/{purchase_id}", status_code=status.HTTP_200_OK)
def get_purchase(purchase_id: int, db: Session = Depends(get_db)):

    purchase = db.query(models.Purchase).filter(models.Purchase.id == purchase_id).first()

    if not purchase:
        raise HTTPException(
            status_code=404,
            detail="Purchase not found with given ID"
        )

    return {
        "message": "Purchase retrieved successfully",
        "data": purchase
    }


# =========================
# UPDATE PURCHASE
# =========================
@router.put("/{purchase_id}", status_code=status.HTTP_200_OK)
def update_purchase(purchase_id: int, purchase: schemas.PurchaseCreate, db: Session = Depends(get_db)):

    existing = db.query(models.Purchase).filter(models.Purchase.id == purchase_id).first()

    if not existing:
        raise HTTPException(status_code=404, detail="Purchase not found")

    if purchase.quantity <= 0:
        raise HTTPException(status_code=400, detail="Quantity must be greater than 0")

    if purchase.purchase_price <= 0:
        raise HTTPException(status_code=400, detail="Purchase price must be greater than 0")

    # ✅ CHECK SUPPLIER EXISTS
    supplier = db.query(models.Supplier).filter(
        models.Supplier.id == purchase.supplier_id
    ).first()

    if not supplier:
        raise HTTPException(status_code=404, detail="Supplier not found")

    # 🔥 HANDLE STOCK DIFFERENCE
    stock = db.query(models.Stock).filter(
        models.Stock.product_id == existing.product_id
    ).first()

    if stock:
        stock.quantity -= existing.quantity
        stock.quantity += purchase.quantity

    # UPDATE PURCHASE
    existing.product_id = purchase.product_id
    existing.supplier_id = purchase.supplier_id   # ✅ UPDATED
    existing.quantity = purchase.quantity
    existing.purchase_price = purchase.purchase_price
    existing.total_price = purchase.quantity * purchase.purchase_price

    db.commit()
    db.refresh(existing)

    return {
        "message": "Purchase updated successfully",
        "data": existing
    }


# =========================
# DELETE PURCHASE
# =========================
@router.delete("/{purchase_id}", status_code=status.HTTP_200_OK)
def delete_purchase(purchase_id: int, db: Session = Depends(get_db)):

    purchase = db.query(models.Purchase).filter(models.Purchase.id == purchase_id).first()

    if not purchase:
        raise HTTPException(status_code=404, detail="Purchase not found")

    # 🔥 REDUCE STOCK WHEN DELETE
    stock = db.query(models.Stock).filter(
        models.Stock.product_id == purchase.product_id
    ).first()

    if stock:
        stock.quantity -= purchase.quantity

    db.delete(purchase)
    db.commit()

    return {
        "message": "Purchase deleted successfully"
    }