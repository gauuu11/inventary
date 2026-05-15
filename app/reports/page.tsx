"use client";

import { useEffect, useState } from "react";
import * as XLSX from "xlsx";

export default function ReportsPage() {

  const [salesReport, setSalesReport] = useState<any>(null);
  const [purchaseReport, setPurchaseReport] = useState<any>(null);
  const [stockReport, setStockReport] = useState<any>(null);
  const [profitReport, setProfitReport] = useState<any>(null);

  // Filter State
  const [filter, setFilter] = useState("month");

  useEffect(() => {
    fetchReports();
  }, [filter]);

  const fetchReports = async () => {

    try {

      // Sales Report
      const salesRes = await fetch(
        `http://127.0.0.1:8000/reports/sales?filter=${filter}`
      );

      const salesData = await salesRes.json();
      setSalesReport(salesData);

      // Purchase Report
      const purchaseRes = await fetch(
        `http://127.0.0.1:8000/reports/purchase?filter=${filter}`
      );

      const purchaseData = await purchaseRes.json();
      setPurchaseReport(purchaseData);

      // Stock Report
      const stockRes = await fetch(
        `http://127.0.0.1:8000/reports/stock?filter=${filter}`
      );

      const stockData = await stockRes.json();
      setStockReport(stockData);

      // Profit Report
      const profitRes = await fetch(
        `http://127.0.0.1:8000/reports/profit?filter=${filter}`
      );

      const profitData = await profitRes.json();
      setProfitReport(profitData);

    } catch (error) {
      console.error("Error fetching reports:", error);
    }
  };

  // Excel Export
  const exportToExcel = () => {

    const reportData = [
      {
        "Report Type": "Sales",
        "Amount (₹)": salesReport?.total_sales_amount || 0,
      },
      {
        "Report Type": "Purchase",
        "Amount (₹)": purchaseReport?.total_purchase_amount || 0,
      },
      {
        "Report Type": "Profit",
        "Amount (₹)": profitReport?.profit || 0,
      },
      {
        "Report Type": "Stock Products",
        "Amount (₹)": stockReport?.total_products || 0,
      },
    ];

    const worksheet = XLSX.utils.json_to_sheet(reportData);

    // Column Width
    worksheet["!cols"] = [
      { wch: 25 },
      { wch: 20 },
    ];

    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      "ERP Reports"
    );

    XLSX.writeFile(
      workbook,
      `ERP_Reports_${filter}.xlsx`
    );
  };

  return (
    <div className="p-6 bg-gray-100 min-h-screen">

      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-8">

        <div>
          <h1 className="text-3xl font-bold text-gray-800">
            Reports Dashboard
          </h1>

          <p className="text-gray-500 mt-1">
            View business reports and analytics
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">

          {/* Filter Dropdown */}
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="bg-white border border-gray-300 rounded-xl px-4 py-3 shadow-sm focus:outline-none"
          >
            <option value="today">Today</option>
            <option value="week">This Week</option>
            <option value="month">This Month</option>
            <option value="year">This Year</option>
          </select>

          {/* Excel Export */}
          <button
            onClick={exportToExcel}
            className="bg-green-600 hover:bg-green-700 text-white px-5 py-3 rounded-xl shadow transition"
          >
            Download Excel
          </button>

        </div>

      </div>

      {/* Report Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">

        {/* Sales */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border-l-4 border-blue-500">

          <h2 className="text-gray-600 font-semibold">
            Sales Report
          </h2>

          <p className="text-3xl font-bold text-blue-600 mt-4">
            ₹ {salesReport?.total_sales_amount || 0}
          </p>

          <p className="text-sm text-gray-500 mt-3">
            Quantity Sold:
            <span className="font-semibold text-gray-700 ml-2">
              {salesReport?.total_quantity_sold || 0}
            </span>
          </p>

        </div>

        {/* Purchase */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border-l-4 border-green-500">

          <h2 className="text-gray-600 font-semibold">
            Purchase Report
          </h2>

          <p className="text-3xl font-bold text-green-600 mt-4">
            ₹ {purchaseReport?.total_purchase_amount || 0}
          </p>

          <p className="text-sm text-gray-500 mt-3">
            Quantity Purchased:
            <span className="font-semibold text-gray-700 ml-2">
              {purchaseReport?.total_quantity_purchased || 0}
            </span>
          </p>

        </div>

        {/* Stock */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border-l-4 border-yellow-500">

          <h2 className="text-gray-600 font-semibold">
            Stock Report
          </h2>

          <p className="text-3xl font-bold text-yellow-600 mt-4">
            {stockReport?.total_products || 0}
          </p>

          <p className="text-sm text-gray-500 mt-3">
            Inventory Status:
            <span className="font-semibold text-green-600 ml-2">
              Active
            </span>
          </p>

        </div>

        {/* Profit */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border-l-4 border-purple-500">

          <h2 className="text-gray-600 font-semibold">
            Profit Report
          </h2>

          <p className="text-3xl font-bold text-purple-600 mt-4">
            ₹ {profitReport?.profit || 0}
          </p>

          <div className="mt-3 text-sm text-gray-500 space-y-1">

            <p>
              Sales:
              <span className="font-semibold text-gray-700 ml-2">
                ₹ {profitReport?.total_sales || 0}
              </span>
            </p>

            <p>
              Purchase:
              <span className="font-semibold text-gray-700 ml-2">
                ₹ {profitReport?.total_purchase || 0}
              </span>
            </p>

          </div>

        </div>

      </div>

      {/* Summary Section */}
      <div className="mt-8 bg-white rounded-2xl shadow-sm p-6">

        <div className="flex items-center justify-between mb-5">

          <h2 className="text-2xl font-bold text-gray-800">
            Report Summary
          </h2>

          <span className="text-sm text-gray-500 capitalize">
            Current Filter: {filter}
          </span>

        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

          {/* Revenue */}
          <div className="bg-blue-50 rounded-xl p-5">

            <p className="text-gray-500">
              Total Revenue
            </p>

            <h3 className="text-2xl font-bold text-blue-600 mt-2">
              ₹ {profitReport?.total_sales || 0}
            </h3>

          </div>

          {/* Expense */}
          <div className="bg-green-50 rounded-xl p-5">

            <p className="text-gray-500">
              Total Expense
            </p>

            <h3 className="text-2xl font-bold text-green-600 mt-2">
              ₹ {profitReport?.total_purchase || 0}
            </h3>

          </div>

          {/* Profit */}
          <div className="bg-purple-50 rounded-xl p-5">

            <p className="text-gray-500">
              Net Profit
            </p>

            <h3 className="text-2xl font-bold text-purple-600 mt-2">
              ₹ {profitReport?.profit || 0}
            </h3>

          </div>

        </div>

      </div>

    </div>
  );
}