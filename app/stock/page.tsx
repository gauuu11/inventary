"use client";

import { useEffect, useState } from "react";

type Stock = {
  id: number;
  product_id: number;
  quantity: number;
  supplier: string;
};

export default function StockPage() {
  const [stock, setStock] = useState<Stock[]>([]);
  const [search, setSearch] = useState("");

  // =========================
  // FETCH STOCK
  // =========================
  const fetchStock = async () => {
    const res = await fetch("http://localhost:8000/stock/");
    const data = await res.json();
    setStock(data);
  };

  useEffect(() => {
    fetchStock();
  }, []);

  // =========================
  // FILTER
  // =========================
  const filteredStock = stock.filter((item) => {
    const productId = item.product_id.toString().toLowerCase();
    const supplier = item.supplier.toLowerCase();
    const searchText = search.toLowerCase();

    return (
      productId.includes(searchText) ||
      supplier.includes(searchText)
    );
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-100 to-gray-200 p-10">
      <div className="max-w-5xl mx-auto">

        {/* HEADER */}
        <div className="bg-white p-6 rounded-2xl shadow-lg mb-6 text-center">
          <h1 className="text-3xl font-bold text-purple-700 flex items-center justify-center gap-2">
            📦 Stock Overview
          </h1>
          <p className="text-gray-500 mt-1">
            Real-time stock status of your products
          </p>
        </div>

        {/* SEARCH */}
        <div className="bg-white p-4 rounded-xl shadow mb-6">
          <input
            placeholder="🔍 Search by Product ID or Supplier..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>

        {/* TABLE */}
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">

          <table className="w-full">
            <thead className="bg-purple-600 text-white">
              <tr>
                <th className="p-3">Product ID</th>
                <th className="p-3">Quantity</th>
                <th className="p-3">Supplier</th>
              </tr>
            </thead>

            <tbody>
              {filteredStock.length === 0 ? (
                <tr>
                  <td colSpan={3} className="text-center p-6 text-gray-500">
                    No stock found 😢
                  </td>
                </tr>
              ) : (
                filteredStock.map((item, index) => (
                  <tr
                    key={item.id}
                    className={`text-center border-t hover:bg-purple-50 transition ${
                      index % 2 === 0 ? "bg-gray-50" : ""
                    }`}
                  >
                    <td className="p-3 font-medium text-gray-700">
                      #{item.product_id}
                    </td>

                    <td className="p-3">
                      <span className="px-3 py-1 rounded-full bg-green-100 text-green-700 font-semibold">
                        {item.quantity}
                      </span>
                    </td>

                    <td className="p-3 text-gray-600">
                      {item.supplier}
                    </td>
                  </tr>
                ))
              )}
            </tbody>

          </table>
        </div>

      </div>
    </div>
  );
}