from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Boolean, Date
from datetime import datetime
from .database import Base
from sqlalchemy.orm import relationship


class Purchase(Base):
    __tablename__ = "purchases"

    id = Column(Integer, primary_key=True, index=True)

    product_id = Column(Integer, ForeignKey("products.id"))
    supplier_id = Column(Integer, ForeignKey("suppliers.id"))  # ✅ NEW

    quantity = Column(Integer)
    purchase_price = Column(Float)
    total_price = Column(Float)

    purchase_date = Column(DateTime, default=datetime.utcnow)

    # ✅ RELATIONSHIPS
    product = relationship("Product")
    supplier = relationship("Supplier")  # ✅ NEW


class Sale(Base):
    __tablename__ = "sales"

    id = Column(Integer, primary_key=True, index=True)

    product_id = Column(Integer, ForeignKey("products.id"))
    customer_id = Column(Integer, ForeignKey("customers.id"))  # 👈 NEW

    quantity = Column(Integer)
    sale_price = Column(Float)
    total_price = Column(Float)

    sale_date = Column(DateTime, default=datetime.utcnow)

    product = relationship("Product")
    customer = relationship("Customer")  # 👈 ADD THIS


#user management
class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)

    first_name = Column(String, nullable=False)
    last_name = Column(String, nullable=False)

    email = Column(String, unique=True, index=True, nullable=False)
    mobile = Column(String, unique=True, nullable=False)

    password = Column(String, nullable=False)

    
#product....

from sqlalchemy import Column, Integer, String, Float, DateTime
from datetime import datetime

class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True, nullable=False)

    price = Column(Float, nullable=False)
    stock = Column(Integer, default=0)

    sku = Column(String, unique=True, index=True)

    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

#stock.....

class Stock(Base):
    __tablename__ = "stock"

    id = Column(Integer, primary_key=True, index=True)

    # ✅ FIX: Use Integer + ForeignKey (matches Product table)
    product_id = Column(Integer, ForeignKey("products.id"), unique=True, index=True)

    
    quantity = Column(Integer, default=0)
    supplier = Column(String)



#customer....

class Customer(Base):
    __tablename__ = "customers"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    phone = Column(String)
    email = Column(String)
    address = Column(String)

#suppliers...

class Supplier(Base):
    __tablename__ = "suppliers"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    email = Column(String)
    phone = Column(String)
    address = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)