"use client";
import { useEffect, useState } from "react";

type Purchase = {
  id: number;
  product_id: number;
  supplier_id: number;
  quantity: number;
  purchase_price: number;
  total_price: number;
};

type Product = {
  id: number;
  name: string;
};

type Supplier = {
  id: number;
  name: string;
};

export default function PurchasePage() {
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [message, setMessage] = useState("");

  const [form, setForm] = useState({
    product_id: "",
    supplier_id: "",
    quantity: "",
    purchase_price: "",
  });

  // ✅ Fetch Data
  const fetchData = async () => {
    try {
      const [purchaseRes, productRes, supplierRes] = await Promise.all([
        fetch("http://localhost:8000/purchase/"),
        fetch("http://localhost:8000/products/"),
        fetch("http://localhost:8000/suppliers/"),
      ]);

      const purchaseData = await purchaseRes.json();
      const productData = await productRes.json();
      const supplierData = await supplierRes.json();

      setPurchases(Array.isArray(purchaseData) ? purchaseData : purchaseData.data || []);
      setProducts(Array.isArray(productData) ? productData : productData.data || []);
      setSuppliers(Array.isArray(supplierData) ? supplierData : supplierData.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // ✅ Submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const res = await fetch("http://localhost:8000/purchase/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product_id: Number(form.product_id),
          supplier_id: Number(form.supplier_id), // ✅ UPDATED
          quantity: Number(form.quantity),
          purchase_price: Number(form.purchase_price),
        }),
      });

      if (!res.ok) throw new Error();

      setMessage("✅ Purchase Added!");
      setForm({
        product_id: "",
        supplier_id: "",
        quantity: "",
        purchase_price: "",
      });

      fetchData();
    } catch {
      setMessage("❌ Failed");
    }

    setTimeout(() => setMessage(""), 2000);
  };

  const deletePurchase = async (id: number) => {
    await fetch(`http://localhost:8000/purchase/${id}`, {
      method: "DELETE",
    });

    setMessage("🗑️ Purchase Deleted!");
    setTimeout(() => setMessage(""), 2000);

    fetchData();
  };

  const updatePurchase = async (item: Purchase) => {
    const quantity = prompt("Enter quantity:", String(item.quantity));
    const price = prompt("Enter price:", String(item.purchase_price));

    if (!quantity || !price) return;

    await fetch(`http://localhost:8000/purchase/${item.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        product_id: item.product_id,
        supplier_id: item.supplier_id, // ✅ UPDATED
        quantity: Number(quantity),
        purchase_price: Number(price),
      }),
    });

    setMessage("✏️ Purchase Updated!");
    setTimeout(() => setMessage(""), 2000);

    fetchData();
  };

  // ✅ Product name
  const getProductName = (id: number) => {
    const product = products.find((p) => p.id === id);
    return product ? product.name : id;
  };

  // ✅ Supplier name
  const getSupplierName = (id: number) => {
    const supplier = suppliers.find((s) => s.id === id);
    return supplier ? supplier.name : id;
  };

  return (
    <div style={container}>
      <div style={header}>
        <h1 style={title}>📦 Purchase Management</h1>
        <p style={subtitle}>Manage your purchases efficiently</p>
      </div>

      {message && <div style={toast}>{message}</div>}

      {/* FORM */}
      <div style={card}>
        <h2 style={cardTitle}>Add Purchase</h2>

        <form onSubmit={handleSubmit} style={formStyle}>
          {/* Product Dropdown */}
          <select
            name="product_id"
            value={form.product_id}
            onChange={handleChange}
            required
            style={inputStyle}
          >
            <option value="">Select Product</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          {/* ✅ Supplier Dropdown */}
          <select
            name="supplier_id"
            value={form.supplier_id}
            onChange={handleChange}
            required
            style={inputStyle}
          >
            <option value="">Select Supplier</option>
            {suppliers.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>

          <input
            name="quantity"
            placeholder="Quantity"
            value={form.quantity}
            onChange={handleChange}
            required
            style={inputStyle}
          />

          <input
            name="purchase_price"
            placeholder="Price"
            value={form.purchase_price}
            onChange={handleChange}
            required
            style={inputStyle}
          />

          <button type="submit" style={addButton}>
            + Add
          </button>
        </form>
      </div>

      {/* TABLE */}
      <div style={card}>
        <h2 style={cardTitle}>Purchase List</h2>

        {purchases.length === 0 ? (
          <p style={{ textAlign: "center" }}>No purchases found</p>
        ) : (
          <table style={table}>
            <thead>
              <tr style={theadRow}>
                <th style={thtd}>ID</th>
                <th style={thtd}>Product</th>
                <th style={thtd}>Supplier</th>
                <th style={thtd}>Qty</th>
                <th style={thtd}>Price</th>
                <th style={thtd}>Total</th>
                <th style={thtd}>Actions</th>
              </tr>
            </thead>

            <tbody>
              {purchases.map((item, index) => (
                <tr
                  key={item.id}
                  style={{
                    background: index % 2 === 0 ? "#f9fafb" : "#ffffff",
                  }}
                >
                  <td style={thtd}>{item.id}</td>
                  <td style={thtd}>{getProductName(item.product_id)}</td>
                  <td style={thtd}>{getSupplierName(item.supplier_id)}</td>
                  <td style={thtd}>{item.quantity}</td>
                  <td style={thtd}>{item.purchase_price}</td>
                  <td style={thtd}>{item.total_price}</td>
                  <td style={thtd}>
                    <button style={editButton} onClick={() => updatePurchase(item)}>
                      Edit
                    </button>
                    <button style={deleteButton} onClick={() => deletePurchase(item.id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

/* 🎨 YOUR ORIGINAL UI (UNCHANGED) */
const container = {
  minHeight: "100vh",
  padding: "40px 20px",
  background: "linear-gradient(to right, #e0e7ff, #f8fafc)",
  fontFamily: "Segoe UI, sans-serif",
};

const header = { textAlign: "center" as const, marginBottom: "20px" };
const title = { fontSize: "32px", fontWeight: "bold" };
const subtitle = { color: "#555" };

const toast = {
  textAlign: "center" as const,
  background: "#22c55e",
  color: "white",
  padding: "10px",
  borderRadius: "8px",
  width: "300px",
  margin: "10px auto",
};

const card = {
  maxWidth: "1000px",
  margin: "20px auto",
  padding: "25px",
  borderRadius: "15px",
  background: "white",
  boxShadow: "0 8px 25px rgba(0,0,0,0.08)",
};

const cardTitle = { textAlign: "center" as const, marginBottom: "20px" };

const formStyle = {
  display: "flex",
  flexWrap: "wrap" as const,
  gap: "15px",
  justifyContent: "center",
};

const inputStyle = {
  padding: "10px",
  borderRadius: "8px",
  border: "1px solid #ddd",
  minWidth: "160px",
};

const addButton = {
  padding: "10px 20px",
  background: "linear-gradient(45deg, #22c55e, #16a34a)",
  color: "white",
  border: "none",
  borderRadius: "8px",
  cursor: "pointer",
};

const table = { width: "100%", borderCollapse: "collapse" as const, textAlign: "center" as const };
const theadRow = { background: "#c7d2fe" };
const thtd = { padding: "12px", borderBottom: "1px solid #e5e7eb" };

const editButton = {
  marginRight: "5px",
  padding: "6px 12px",
  background: "#3b82f6",
  color: "white",
  border: "none",
  borderRadius: "6px",
  cursor: "pointer",
};

const deleteButton = {
  padding: "6px 12px",
  background: "#ef4444",
  color: "white",
  border: "none",
  borderRadius: "6px",
  cursor: "pointer",
};