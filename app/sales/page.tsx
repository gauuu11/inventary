"use client";
import { useEffect, useState } from "react";

type Sale = {
  id: number;
  product_id: number;
  customer_id: number; // ✅ UPDATED
  quantity: number;
  sale_price: number;
  total_price: number;
};

type Product = {
  id: number;
  name: string;
};

type Customer = {
  id: number;
  name: string;
};

export default function SalesPage() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]); // ✅ NEW
  const [message, setMessage] = useState("");

  const [form, setForm] = useState({
    product_id: "",
    customer_id: "", // ✅ UPDATED
    quantity: "",
    sale_price: "",
  });

  const fetchData = async () => {
    try {
      const [salesRes, productRes, customerRes] = await Promise.all([
        fetch("http://localhost:8000/sales/"),
        fetch("http://localhost:8000/products/"),
        fetch("http://localhost:8000/customers/"), // ✅ NEW
      ]);

      const salesData = await salesRes.json();
      const productData = await productRes.json();
      const customerData = await customerRes.json();

      setSales(Array.isArray(salesData) ? salesData : salesData.data || []);
      setProducts(Array.isArray(productData) ? productData : productData.data || []);
      setCustomers(Array.isArray(customerData) ? customerData : customerData.data || []);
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const res = await fetch("http://localhost:8000/sales/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product_id: Number(form.product_id),
          customer_id: Number(form.customer_id), // ✅ UPDATED
          quantity: Number(form.quantity),
          sale_price: Number(form.sale_price),
        }),
      });

      if (!res.ok) throw new Error();

      setMessage("✅ Sale Added!");
      setForm({
        product_id: "",
        customer_id: "",
        quantity: "",
        sale_price: "",
      });

      fetchData();
    } catch {
      setMessage("❌ Failed");
    }

    setTimeout(() => setMessage(""), 2000);
  };

  const deleteSale = async (id: number) => {
    await fetch(`http://localhost:8000/sales/${id}`, {
      method: "DELETE",
    });

    setMessage("🗑️ Sale Deleted!");
    setTimeout(() => setMessage(""), 2000);

    fetchData();
  };

  const updateSale = async (item: Sale) => {
    const quantity = prompt("Enter quantity:", String(item.quantity));
    const price = prompt("Enter price:", String(item.sale_price));

    if (!quantity || !price) return;

    await fetch(`http://localhost:8000/sales/${item.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        product_id: item.product_id,
        customer_id: item.customer_id, // ✅ UPDATED
        quantity: Number(quantity),
        sale_price: Number(price),
      }),
    });

    setMessage("✏️ Sale Updated!");
    setTimeout(() => setMessage(""), 2000);

    fetchData();
  };

  const getProductName = (id: number) => {
    const product = products.find((p) => p.id === id);
    return product ? product.name : id;
  };

  const getCustomerName = (id: number) => {
    const customer = customers.find((c) => c.id === id);
    return customer ? customer.name : id;
  };

  return (
    <div style={container}>
      <div style={header}>
        <h1 style={title}>💰 Sales Management</h1>
        <p style={subtitle}>Manage your sales efficiently</p>
      </div>

      {message && <div style={toast}>{message}</div>}

      <div style={card}>
        <h2 style={cardTitle}>Add Sale</h2>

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

          {/* ✅ Customer Dropdown */}
          <select
            name="customer_id"
            value={form.customer_id}
            onChange={handleChange}
            required
            style={inputStyle}
          >
            <option value="">Select Customer</option>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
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
            name="sale_price"
            placeholder="Price"
            value={form.sale_price}
            onChange={handleChange}
            required
            style={inputStyle}
          />

          <button type="submit" style={addButton}>
            + Add
          </button>
        </form>
      </div>

      <div style={card}>
        <h2 style={cardTitle}>Sales List</h2>

        {sales.length === 0 ? (
          <p style={{ textAlign: "center" }}>No sales found</p>
        ) : (
          <table style={table}>
            <thead>
              <tr style={theadRow}>
                <th style={thtd}>ID</th>
                <th style={thtd}>Product</th>
                <th style={thtd}>Customer</th>
                <th style={thtd}>Qty</th>
                <th style={thtd}>Price</th>
                <th style={thtd}>Total</th>
                <th style={thtd}>Actions</th>
              </tr>
            </thead>

            <tbody>
              {sales.map((item, index) => (
                <tr
                  key={item.id}
                  style={{
                    background: index % 2 === 0 ? "#f0f9ff" : "#ffffff",
                  }}
                >
                  <td style={thtd}>{item.id}</td>
                  <td style={thtd}>{getProductName(item.product_id)}</td>
                  <td style={thtd}>{getCustomerName(item.customer_id)}</td>
                  <td style={thtd}>{item.quantity}</td>
                  <td style={thtd}>{item.sale_price}</td>
                  <td style={thtd}>{item.total_price}</td>
                  <td style={thtd}>
                    <button style={editButton} onClick={() => updateSale(item)}>
                      Edit
                    </button>
                    <button style={deleteButton} onClick={() => deleteSale(item.id)}>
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
/* 🎨 BLUE THEME */
const container = {
  minHeight: "100vh",
  padding: "40px 20px",
  background: "linear-gradient(to right, #dbeafe, #f8fafc)",
  fontFamily: "Segoe UI, sans-serif",
};

const header = { textAlign: "center" as const, marginBottom: "20px" };
const title = { fontSize: "32px", fontWeight: "bold" };
const subtitle = { color: "#555" };

const toast = {
  textAlign: "center" as const,
  background: "#3b82f6",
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
  background: "linear-gradient(45deg, #3b82f6, #2563eb)",
  color: "white",
  border: "none",
  borderRadius: "8px",
  cursor: "pointer",
};

const table = {
  width: "100%",
  borderCollapse: "collapse" as const,
  textAlign: "center" as const,
};

const theadRow = { background: "#bfdbfe" };

const thtd = {
  padding: "12px",
  borderBottom: "1px solid #e5e7eb",
};

const editButton = {
  marginRight: "5px",
  padding: "6px 12px",
  background: "#2563eb",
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