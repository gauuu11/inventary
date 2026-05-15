from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime, date

# ===================== PURCHASE =====================

class PurchaseCreate(BaseModel):
    product_id: int = Field(..., gt=0, description="Product ID must be greater than 0")
    supplier_id: int 
    #supplier_name: str = Field(..., min_length=2, max_length=100)
    quantity: int = Field(..., gt=0)
    purchase_price: float = Field(..., gt=0)


# ===================== SALES =====================

class SaleCreate(BaseModel):
    product_id: int
    customer_id: int   # 👈 ADD
    quantity: int
    sale_price: float


# ===================== USER management =====================

# -------- SIGNUP --------
class UserCreate(BaseModel):
    firstName: str = Field(..., min_length=2, max_length=50)
    lastName: str = Field(..., min_length=2, max_length=50)
    email: EmailStr
    phone: str = Field(..., pattern="^[0-9]{10}$")  # exactly 10 digits
    password: str = Field(..., min_length=6)


# -------- LOGIN --------
class UserLogin(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=6)


# -------- UPDATE --------
class UserUpdate(BaseModel):
    firstName: Optional[str] = Field(None, min_length=2, max_length=50)
    lastName: Optional[str] = Field(None, min_length=2, max_length=50)
    email: Optional[EmailStr] = None
    phone: Optional[str] = Field(None, pattern="^[0-9]{10}$")
    password: Optional[str] = Field(None, min_length=6)


# -------- RESPONSE --------
class UserResponse(BaseModel):
    id: int
    first_name: str
    last_name: str
    email: str
    mobile: str

    class Config:
        from_attributes = True


#product.....
class ProductBase(BaseModel):
    name: str
    price: float
    stock: int
    sku: Optional[str] = None 

class ProductCreate(ProductBase):
    pass

class Product(ProductBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

#stock....

# 🔹 Base schema (common fields)
class StockBase(BaseModel):
    product_id: int
    
    quantity: int
    supplier: str


# 🔹 Create schema
class StockCreate(StockBase):
    pass


# 🔹 Update schema (optional but professional)
class StockUpdate(BaseModel):
    
    quantity: int | None = None
    supplier: str | None = None


# 🔹 Response schema
class StockResponse(StockBase):
    id: int

    class Config:
        from_attributes = True



#customer....

class CustomerBase(BaseModel):
    name: str
    phone: Optional[str] = None
    email: Optional[str] = None
    address: Optional[str] = None

class CustomerCreate(CustomerBase):
    pass

class CustomerResponse(CustomerBase):
    id: int

    class Config:
        from_attributes = True

#suppliers....

class SupplierCreate(BaseModel):
    name: str
    email: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None


class SupplierResponse(SupplierCreate):
    id: int

    class Config:
        from_attributes = True