from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app import schemas, models
from app.database import SessionLocal

router = APIRouter(
    prefix="/stock",
    tags=["Stock"]
)


# ✅ DB Dependency
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# ✅ CREATE STOCK
@router.post("/", response_model=schemas.StockResponse)
def create_stock(stock: schemas.StockCreate, db: Session = Depends(get_db)):
    
    existing_stock = db.query(models.Stock).filter(
        models.Stock.product_id == stock.product_id
    ).first()

    if existing_stock:
        raise HTTPException(status_code=400, detail="Stock already exists for this product!")

    new_stock = models.Stock(**stock.dict())
    db.add(new_stock)
    db.commit()
    db.refresh(new_stock)

    return new_stock


# ✅ GET ALL STOCK
@router.get("/", response_model=list[schemas.StockResponse])
def read_stock(db: Session = Depends(get_db)):
    return db.query(models.Stock).all()


# ✅ GET STOCK BY PRODUCT ID (🔥 VERY IMPORTANT for Sales)
@router.get("/product/{product_id}", response_model=schemas.StockResponse)
def get_stock_by_product(product_id: int, db: Session = Depends(get_db)):
    
    stock = db.query(models.Stock).filter(
        models.Stock.product_id == product_id
    ).first()

    if not stock:
        raise HTTPException(status_code=404, detail="Stock not found")

    return stock


# ✅ DELETE STOCK
@router.delete("/{stock_id}")
def delete_stock(stock_id: int, db: Session = Depends(get_db)):
    
    stock = db.query(models.Stock).filter(
        models.Stock.id == stock_id
    ).first()

    if not stock:
        raise HTTPException(status_code=404, detail="Stock not found")

    db.delete(stock)
    db.commit()

    return {"message": "Stock deleted successfully"}


# ✅ UPDATE STOCK
@router.put("/{stock_id}", response_model=schemas.StockResponse)
def update_stock(stock_id: int, stock: schemas.StockUpdate, db: Session = Depends(get_db)):
    
    existing_stock = db.query(models.Stock).filter(
        models.Stock.id == stock_id
    ).first()

    if not existing_stock:
        raise HTTPException(status_code=404, detail="Stock not found")

    update_data = stock.dict(exclude_unset=True)

    for key, value in update_data.items():
        setattr(existing_stock, key, value)

    db.commit()
    db.refresh(existing_stock)

    return existing_stock