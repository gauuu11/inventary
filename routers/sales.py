from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app import models, schemas

router = APIRouter(prefix="/sales", tags=["Sales"])


# =========================
# CREATE SALE
# =========================
@router.post("/", status_code=status.HTTP_201_CREATED)
def create_sale(sale: schemas.SaleCreate, db: Session = Depends(get_db)):

    if sale.quantity <= 0:
        raise HTTPException(status_code=400, detail="Quantity must be greater than 0")

    # 🔥 CHECK STOCK
    stock = db.query(models.Stock).filter(
        models.Stock.product_id == sale.product_id
    ).first()

    if not stock:
        raise HTTPException(status_code=404, detail="Stock not found for this product")

    if stock.quantity < sale.quantity:
        raise HTTPException(status_code=400, detail="Not enough stock available")

    # 🔥 CHECK CUSTOMER
    customer = db.query(models.Customer).filter(
        models.Customer.id == sale.customer_id
    ).first()

    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")

    total = sale.quantity * sale.sale_price

    # ✅ CREATE SALE
    new_sale = models.Sale(
        product_id=sale.product_id,
        customer_id=sale.customer_id,   # 👈 UPDATED
        quantity=sale.quantity,
        sale_price=sale.sale_price,
        total_price=total
    )

    db.add(new_sale)

    # 🔥 REDUCE STOCK
    stock.quantity -= sale.quantity

    db.commit()
    db.refresh(new_sale)

    return {
        "message": "Sale created successfully",
        "data": new_sale
    }


# =========================
# GET ALL SALES
# =========================
@router.get("/", status_code=status.HTTP_200_OK)
def get_all_sales(db: Session = Depends(get_db)):

    sales = db.query(models.Sale).all()

    return {
        "message": "All sales fetched successfully",
        "data": sales
    }


# =========================
# GET SINGLE SALE
# =========================
@router.get("/{sale_id}", status_code=status.HTTP_200_OK)
def get_sale(sale_id: int, db: Session = Depends(get_db)):

    sale = db.query(models.Sale).filter(models.Sale.id == sale_id).first()

    if not sale:
        raise HTTPException(status_code=404, detail="Sale not found")

    return {
        "message": "Sale fetched successfully",
        "data": sale
    }


# =========================
# UPDATE SALE
# =========================
@router.put("/{sale_id}", status_code=status.HTTP_200_OK)
def update_sale(sale_id: int, sale: schemas.SaleCreate, db: Session = Depends(get_db)):

    existing = db.query(models.Sale).filter(models.Sale.id == sale_id).first()

    if not existing:
        raise HTTPException(status_code=404, detail="Sale not found")

    if sale.quantity <= 0:
        raise HTTPException(status_code=400, detail="Quantity must be greater than 0")

    # 🔥 CHECK CUSTOMER
    customer = db.query(models.Customer).filter(
        models.Customer.id == sale.customer_id
    ).first()

    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")

    # 🔥 HANDLE STOCK
    stock = db.query(models.Stock).filter(
        models.Stock.product_id == existing.product_id
    ).first()

    if not stock:
        raise HTTPException(status_code=404, detail="Stock not found")

    # Step 1: Add back old quantity
    stock.quantity += existing.quantity

    # Step 2: Check new quantity
    if stock.quantity < sale.quantity:
        raise HTTPException(status_code=400, detail="Not enough stock for update")

    # Step 3: Deduct new quantity
    stock.quantity -= sale.quantity

    # ✅ UPDATE SALE
    existing.product_id = sale.product_id
    existing.customer_id = sale.customer_id   # 👈 UPDATED
    existing.quantity = sale.quantity
    existing.sale_price = sale.sale_price
    existing.total_price = sale.quantity * sale.sale_price

    db.commit()
    db.refresh(existing)

    return {
        "message": "Sale updated successfully",
        "data": existing
    }


# =========================
# DELETE SALE
# =========================
@router.delete("/{sale_id}", status_code=status.HTTP_200_OK)
def delete_sale(sale_id: int, db: Session = Depends(get_db)):

    sale = db.query(models.Sale).filter(models.Sale.id == sale_id).first()

    if not sale:
        raise HTTPException(status_code=404, detail="Sale not found")

    # 🔥 RESTORE STOCK
    stock = db.query(models.Stock).filter(
        models.Stock.product_id == sale.product_id
    ).first()

    if stock:
        stock.quantity += sale.quantity

    db.delete(sale)
    db.commit()

    return {
        "message": "Sale deleted successfully"
    }