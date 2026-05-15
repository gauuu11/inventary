from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Sale, Purchase, Stock

from datetime import datetime, timedelta


router = APIRouter(
    prefix="/reports",
    tags=["Reports"]
)


# Helper Function for Date Filtering
# Helper Function for Date Filtering
def apply_date_filter(query, model, filter_type):

    today = datetime.now()

    # Sale Model
    if model == Sale:
        date_field = Sale.sale_date

    # Purchase Model
    elif model == Purchase:
        date_field = Purchase.purchase_date

    else:
        return query

    # Today
    if filter_type == "today":

        start_date = today.replace(
            hour=0,
            minute=0,
            second=0,
            microsecond=0
        )

        query = query.filter(date_field >= start_date)

    # Week
    elif filter_type == "week":

        start_date = today - timedelta(days=7)

        query = query.filter(date_field >= start_date)

    # Month
    elif filter_type == "month":

        start_date = today.replace(
            day=1,
            hour=0,
            minute=0,
            second=0,
            microsecond=0
        )

        query = query.filter(date_field >= start_date)

    # Year
    elif filter_type == "year":

        start_date = today.replace(
            month=1,
            day=1,
            hour=0,
            minute=0,
            second=0,
            microsecond=0
        )

        query = query.filter(date_field >= start_date)

    return query


# Sales Report
@router.get("/sales")
def sales_report(
    filter: str = Query("month"),
    db: Session = Depends(get_db)
):

    sales_query = db.query(Sale)

    sales_query = apply_date_filter(
        sales_query,
        Sale,
        filter
    )

    sales = sales_query.all()

    total_sales = 0
    total_quantity = 0

    report_data = []

    for sale in sales:

        total_sales += sale.total_price
        total_quantity += sale.quantity

        report_data.append({
            "id": sale.id,
            "product_id": sale.product_id,
            "customer_id": sale.customer_id,
            "quantity": sale.quantity,
            "total_price": sale.total_price,
            "sale_date": sale.sale_date
        })

    return {
        "total_sales_amount": total_sales,
        "total_quantity_sold": total_quantity,
        "sales": report_data
    }


# Purchase Report
@router.get("/purchase")
def purchase_report(
    filter: str = Query("month"),
    db: Session = Depends(get_db)
):

    purchase_query = db.query(Purchase)

    purchase_query = apply_date_filter(
        purchase_query,
        Purchase,
        filter
    )

    purchases = purchase_query.all()

    total_purchase_amount = 0
    total_quantity = 0

    report_data = []

    for purchase in purchases:

        total_purchase_amount += purchase.total_price
        total_quantity += purchase.quantity

        report_data.append({
            "id": purchase.id,
            "product_id": purchase.product_id,
            "supplier_id": purchase.supplier_id,
            "quantity": purchase.quantity,
            "total_price": purchase.total_price,
            "purchase_date": purchase.purchase_date
        })

    return {
        "total_purchase_amount": total_purchase_amount,
        "total_quantity_purchased": total_quantity,
        "purchases": report_data
    }


# Stock Report
@router.get("/stock")
def stock_report(
    filter: str = Query("month"),
    db: Session = Depends(get_db)
):

    stocks = db.query(Stock).all()

    report_data = []

    for stock in stocks:

        report_data.append({
            "id": stock.id,
            "product_id": stock.product_id,
            "quantity": stock.quantity
        })

    return {
        "total_products": len(report_data),
        "stock": report_data
    }


# Profit Report
@router.get("/profit")
def profit_report(
    filter: str = Query("month"),
    db: Session = Depends(get_db)
):

    sales_query = db.query(Sale)
    purchase_query = db.query(Purchase)

    sales_query = apply_date_filter(
        sales_query,
        Sale,
        filter
    )

    purchase_query = apply_date_filter(
        purchase_query,
        Purchase,
        filter
    )

    sales = sales_query.all()
    purchases = purchase_query.all()

    total_sales = sum(
        sale.total_price for sale in sales
    )

    total_purchase = sum(
        purchase.total_price for purchase in purchases
    )

    profit = total_sales - total_purchase

    return {
        "total_sales": total_sales,
        "total_purchase": total_purchase,
        "profit": profit
    }