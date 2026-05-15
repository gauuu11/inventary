from fastapi import FastAPI
from app.database import engine
from app import models
from routers import purchase, sales, users, product, stock, customer, supplier, report
 

from fastapi.middleware.cors import CORSMiddleware

models.Base.metadata.create_all(bind=engine)

app = FastAPI()

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # allow frontend
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(purchase.router, tags=["Purchase"])
app.include_router(sales.router, tags=["Sales"])
app.include_router(users.router, prefix="/users", tags=["Users"])  # ✅ added
app.include_router(product.router, prefix="/products", tags=["Product"])
app.include_router(stock.router, tags=["Stock"])

app.include_router(customer.router)
app.include_router(supplier.router)
app.include_router(report.router)


# Home Route
@app.get("/")
def home():
    return {"message": "Sales and Purchase Management Running"}