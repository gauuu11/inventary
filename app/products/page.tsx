"use client";

import { useState, useEffect } from "react";

type Product = {
  id: number;
  name: string;
  price: number;
  stock: number;
  sku?: string;
};

export default function ProductPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [message, setMessage] = useState("");

  const [form, setForm] = useState({
    name: "",
    price: "",
    stock: "",
    sku: "",
  });

  // FETCH PRODUCTS
  const fetchProducts = async () => {
    try {
      const res = await fetch("http://127.0.0.1:8000/products/");
      const data = await res.json();
      setProducts(data);
    } catch {
      setMessage("❌ Backend not running");
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // ADD PRODUCT
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.name || !form.price || !form.stock) {
      setMessage("⚠️ Fill all required fields");
      return;
    }

    const res = await fetch("http://127.0.0.1:8000/products/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.name,
        price: parseFloat(form.price),
        stock: parseInt(form.stock),
        sku: form.sku,
      }),
    });

    if (res.ok) {
      setMessage("✅ Product Added Successfully");
      setForm({ name: "", price: "", stock: "", sku: "" });
      fetchProducts();
    } else {
      setMessage("❌ Failed to add product");
    }
  };

  // DELETE PRODUCT
  const handleDelete = async (id: number) => {
    const res = await fetch(`http://127.0.0.1:8000/products/${id}`, {
      method: "DELETE",
    });

    if (res.ok) {
      setMessage("🗑️ Product Deleted");
      fetchProducts();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      
      {/* HEADER */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-blue-900">
          📦 Product Management
        </h1>

        <button
          onClick={fetchProducts}
          className="bg-white px-4 py-2 rounded-lg shadow hover:bg-gray-100 text-sm"
        >
          🔄 Refresh
        </button>
      </div>

      {/* MESSAGE */}
      {message && (
        <div className="mb-6 p-4 rounded-xl shadow bg-white border-l-4 border-blue-500 text-sm">
          {message}
        </div>
      )}

      {/* MAIN GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* FORM CARD */}
        <div className="bg-white p-6 rounded-2xl shadow-lg">
          <h2 className="text-lg font-semibold text-blue-700 mb-4">
            ➕ Add Product
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="text"
              placeholder="Product Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
            />

            <input
              type="number"
              placeholder="Price"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
            />

            <input
              type="number"
              placeholder="Stock"
              value={form.stock}
              onChange={(e) => setForm({ ...form, stock: e.target.value })}
              className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
            />

            <input
              type="text"
              placeholder="SKU (optional)"
              value={form.sku}
              onChange={(e) => setForm({ ...form, sku: e.target.value })}
              className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
            />

            <button className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition">
              + Add Product
            </button>
          </form>
        </div>

        {/* TABLE CARD */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-lg overflow-hidden">
          <div className="flex justify-between items-center p-4 border-b">
            <h2 className="font-semibold text-blue-700">
              📋 Product List
            </h2>
            <span className="text-sm text-gray-500">
              Total: {products.length}
            </span>
          </div>

          <table className="w-full text-left">
            <thead className="bg-blue-100 text-sm">
              <tr>
                <th className="p-4">Name</th>
                <th className="p-4">Price</th>
                <th className="p-4">Stock</th>
                <th className="p-4">SKU</th>
                <th className="p-4 text-center">Action</th>
              </tr>
            </thead>

            <tbody>
              {products.map((p) => (
                <tr key={p.id} className="border-t hover:bg-blue-50 transition">
                  <td className="p-4 font-medium">{p.name}</td>
                  <td className="p-4 text-green-600 font-semibold">
                    ₹{p.price}
                  </td>
                  <td className="p-4">{p.stock}</td>
                  <td className="p-4">{p.sku || "-"}</td>
                  <td className="p-4 text-center">
                    <button
                      onClick={() => handleDelete(p.id)}
                      className="px-4 py-1 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {products.length === 0 && (
            <div className="p-10 text-center text-gray-400">
              🚫 No Products Found
            </div>
          )}
        </div>
      </div>
    </div>
  );
}