"use client";

import { useEffect, useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, Cell,
} from "recharts";
import {
  Package, ShoppingCart, BarChart3, Boxes,
  TrendingUp, TrendingDown, AlertTriangle, CheckCircle,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

interface Stats {
  products: number; sales: number; purchases: number;
  stock: number; revenue: number; purchaseCost: number;
}

// ─── Card Config ──────────────────────────────────────────────────────────────

const cards = (stats: Stats) => [
  { label: "Products",      value: stats.products,                   icon: Package,      color: "#60a5fa", bg: "rgba(96,165,250,0.1)"  },
  { label: "Sales",         value: stats.sales,                      icon: BarChart3,    color: "#34d399", bg: "rgba(52,211,153,0.1)"  },
  { label: "Purchases",     value: stats.purchases,                  icon: ShoppingCart, color: "#f472b6", bg: "rgba(244,114,182,0.1)" },
  { label: "Stock Items",   value: stats.stock,                      icon: Boxes,        color: "#a78bfa", bg: "rgba(167,139,250,0.1)" },
  { label: "Revenue",       value: `₹ ${stats.revenue.toLocaleString()}`,    icon: TrendingUp,   color: "#34d399", bg: "rgba(52,211,153,0.1)"  },
  { label: "Purchase Cost", value: `₹ ${stats.purchaseCost.toLocaleString()}`, icon: TrendingDown, color: "#fb923c", bg: "rgba(251,146,60,0.1)"  },
];

const BAR_COLORS = ["#60a5fa", "#34d399", "#a78bfa"];

// ─── Custom Tooltip ───────────────────────────────────────────────────────────

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: "#0d1526", border: "1px solid rgba(255,255,255,0.1)",
      borderRadius: 10, padding: "10px 16px", color: "#f1f5f9", fontSize: 13,
    }}>
      <p style={{ margin: 0, fontWeight: 600 }}>{label}</p>
      <p style={{ margin: "4px 0 0", color: "#60a5fa" }}>{payload[0].value}</p>
    </div>
  );
};

// ─── Dashboard ────────────────────────────────────────────────────────────────

export default function Dashboard() {
  const [stats, setStats] = useState<Stats>({
    products: 0, sales: 0, purchases: 0, stock: 0, revenue: 0, purchaseCost: 0,
  });
  const [lowStockItems, setLowStockItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [productsRes, salesRes, purchasesRes, stockRes] = await Promise.all([
          fetch("http://127.0.0.1:8000/products/").then(r => r.json()),
          fetch("http://127.0.0.1:8000/sales/").then(r => r.json()),
          fetch("http://127.0.0.1:8000/purchase/").then(r => r.json()),
          fetch("http://127.0.0.1:8000/stock/").then(r => r.json()),
        ]);
        const products  = Array.isArray(productsRes)  ? productsRes  : productsRes.data  || [];
        const sales     = Array.isArray(salesRes)     ? salesRes     : salesRes.data     || [];
        const purchases = Array.isArray(purchasesRes) ? purchasesRes : purchasesRes.data || [];
        const stock     = Array.isArray(stockRes)     ? stockRes     : stockRes.data     || [];

        setStats({
          products: products.length,
          sales: sales.length,
          purchases: purchases.length,
          stock: stock.length,
          revenue: sales.reduce((s: number, i: any) => s + (i.total_price || 0), 0),
          purchaseCost: purchases.reduce((s: number, i: any) => s + (i.total_price || 0), 0),
        });
        setLowStockItems(stock.filter((i: any) => i.quantity < 5));
      } catch (e) {
        console.error("Dashboard fetch error:", e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const chartData = [
    { name: "Sales",     value: stats.sales },
    { name: "Purchases", value: stats.purchases },
    { name: "Products",  value: stats.products },
  ];

  const profit = stats.revenue - stats.purchaseCost;

  return (
    <>
      <style>{STYLES}</style>
      <div className="dash-root">

        {/* Header */}
        <div className="dash-header">
          <div>
            <h1 className="dash-title">Dashboard</h1>
            <p className="dash-subtitle">Welcome back, Admin — here's your overview</p>
          </div>
          <div className="dash-badge">
            <span className="badge-dot" />
            Live
          </div>
        </div>

        {/* Profit banner */}
        <div className="profit-banner" style={{ borderColor: profit >= 0 ? "rgba(52,211,153,0.3)" : "rgba(251,146,60,0.3)" }}>
          <div className="profit-label">Net Profit / Loss</div>
          <div className="profit-value" style={{ color: profit >= 0 ? "#34d399" : "#fb923c" }}>
            {profit >= 0 ? "+" : ""}₹ {Math.abs(profit).toLocaleString()}
          </div>
        </div>

        {/* Stat Cards */}
        <div className="cards-grid">
          {cards(stats).map((card, i) => {
            const Icon = card.icon;
            return (
              <div className="stat-card" key={card.label} style={{ animationDelay: `${i * 60}ms` }}>
                <div className="card-icon-wrap" style={{ background: card.bg, color: card.color }}>
                  <Icon size={18} />
                </div>
                <div className="card-body">
                  <p className="card-label">{card.label}</p>
                  <p className="card-value" style={{ color: card.color }}>
                    {loading ? "—" : card.value}
                  </p>
                </div>
                <div className="card-glow" style={{ background: card.bg }} />
              </div>
            );
          })}
        </div>

        {/* Chart + Low Stock row */}
        <div className="bottom-row">

          {/* Chart */}
          <div className="chart-panel">
            <div className="panel-header">
              <h2 className="panel-title">Overview</h2>
              <span className="panel-chip">This period</span>
            </div>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={chartData} barSize={36}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: "#64748b", fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#64748b", fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
                <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                  {chartData.map((_, i) => <Cell key={i} fill={BAR_COLORS[i]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Low Stock */}
          <div className="alert-panel">
            <div className="panel-header">
              <h2 className="panel-title">Low Stock</h2>
              {lowStockItems.length > 0 && (
                <span className="alert-count">{lowStockItems.length}</span>
              )}
            </div>

            {loading ? (
              <p className="muted-text">Loading...</p>
            ) : lowStockItems.length === 0 ? (
              <div className="all-clear">
                <CheckCircle size={20} color="#34d399" />
                <span>All stock levels are healthy</span>
              </div>
            ) : (
              <div className="alert-list">
                {lowStockItems.map((item: any) => (
                  <div key={item.id} className="alert-item">
                    <div className="alert-icon"><AlertTriangle size={14} /></div>
                    <div className="alert-info">
                      <p className="alert-name">{item.product_name || "Product"}</p>
                      <p className="alert-qty">Qty: {item.quantity}</p>
                    </div>
                    <div className="alert-bar-wrap">
                      <div className="alert-bar" style={{ width: `${Math.min(item.quantity * 20, 100)}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </div>
    </>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700&display=swap');

  .dash-root {
    font-family: 'Outfit', sans-serif;
    background: #080c18;
    min-height: 100vh;
    padding: 32px;
    color: #f1f5f9;
    box-sizing: border-box;
  }

  /* Header */
  .dash-header {
    display: flex; align-items: flex-start; justify-content: space-between;
    margin-bottom: 24px;
  }
  .dash-title { font-size: 26px; font-weight: 700; letter-spacing: -0.5px; margin: 0; }
  .dash-subtitle { font-size: 13px; color: #475569; margin: 4px 0 0; }
  .dash-badge {
    display: flex; align-items: center; gap: 6px;
    background: rgba(52,211,153,0.1); border: 1px solid rgba(52,211,153,0.25);
    color: #34d399; font-size: 12px; font-weight: 600;
    padding: 5px 12px; border-radius: 20px;
  }
  .badge-dot {
    width: 7px; height: 7px; border-radius: 50%; background: #34d399;
    box-shadow: 0 0 6px #34d399; animation: pulse-dot 2s ease infinite;
  }
  @keyframes pulse-dot { 0%,100% { opacity:1; } 50% { opacity:0.4; } }

  /* Profit banner */
  .profit-banner {
    display: flex; align-items: center; justify-content: space-between;
    background: rgba(255,255,255,0.03); border: 1px solid;
    border-radius: 14px; padding: 14px 20px; margin-bottom: 24px;
  }
  .profit-label { font-size: 13px; color: #64748b; font-weight: 500; }
  .profit-value { font-size: 22px; font-weight: 700; letter-spacing: -0.5px; }

  /* Cards */
  .cards-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
    gap: 16px; margin-bottom: 24px;
  }
  .stat-card {
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 14px; padding: 18px 16px;
    display: flex; align-items: center; gap: 14px;
    position: relative; overflow: hidden;
    animation: fadeUp 0.4s ease both;
    transition: transform 0.2s ease, border-color 0.2s ease;
  }
  .stat-card:hover { transform: translateY(-2px); border-color: rgba(255,255,255,0.13); }
  @keyframes fadeUp { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:translateY(0); } }
  .card-glow {
    position: absolute; inset: 0; opacity: 0.08; pointer-events: none;
    border-radius: 14px;
  }
  .card-icon-wrap {
    width: 42px; height: 42px; border-radius: 11px;
    display: flex; align-items: center; justify-content: center; flex-shrink: 0;
  }
  .card-label { font-size: 12px; color: #64748b; margin: 0 0 4px; font-weight: 500; }
  .card-value { font-size: 22px; font-weight: 700; margin: 0; letter-spacing: -0.5px; }

  /* Bottom row */
  .bottom-row {
    display: grid; grid-template-columns: 1fr 380px; gap: 16px;
  }
  @media (max-width: 900px) { .bottom-row { grid-template-columns: 1fr; } }

  /* Panels */
  .chart-panel, .alert-panel {
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 16px; padding: 22px;
  }
  .panel-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 18px; }
  .panel-title { font-size: 16px; font-weight: 700; margin: 0; }
  .panel-chip {
    font-size: 11px; font-weight: 600; color: #475569;
    background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.07);
    padding: 4px 10px; border-radius: 20px;
  }
  .alert-count {
    background: rgba(251,146,60,0.15); color: #fb923c;
    font-size: 11px; font-weight: 700;
    padding: 3px 9px; border-radius: 20px;
    border: 1px solid rgba(251,146,60,0.3);
  }

  /* Low stock items */
  .all-clear {
    display: flex; align-items: center; gap: 10px;
    color: #34d399; font-size: 13px; padding: 12px 0;
  }
  .alert-list { display: flex; flex-direction: column; gap: 10px; }
  .alert-item {
    background: rgba(251,146,60,0.06);
    border: 1px solid rgba(251,146,60,0.15);
    border-radius: 10px; padding: 12px;
    display: flex; align-items: center; gap: 10px;
  }
  .alert-icon { color: #fb923c; flex-shrink: 0; }
  .alert-info { flex: 1; }
  .alert-name { font-size: 13px; font-weight: 600; color: #e2e8f0; margin: 0; }
  .alert-qty  { font-size: 11px; color: #94a3b8; margin: 2px 0 0; }
  .alert-bar-wrap { width: 60px; height: 4px; background: rgba(255,255,255,0.08); border-radius: 4px; overflow: hidden; }
  .alert-bar { height: 100%; background: #fb923c; border-radius: 4px; }

  .muted-text { color: #475569; font-size: 13px; }
`;
