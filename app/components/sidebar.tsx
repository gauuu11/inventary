
"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,  // 👈 ADD THIS
  Users,
  UserCircle,
  Package,
  ShoppingCart,
  BarChart3,
  Boxes,
  
  ChevronLeft,
  Menu,
  Truck,   // ✅ ADD THIS (Supplier icon)
  FileBarChart2,
  
} from "lucide-react";


const menuItems = [
  { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard, color: "#38bdf8" }, // 👈 ADD THIS
  { name: "Users", path: "/auth", icon: Users, color: "#60a5fa" },
  { name: "Products", path: "/products", icon: Package, color: "#34d399" },
  { name: "Purchases", path: "/purchase", icon: ShoppingCart, color: "#f472b6" },
  { name: "Suppliers", path: "/suppliers", icon: Truck, color: "#14b8a6" },
  { name: "Sales", path: "/sales", icon: BarChart3, color: "#fb923c" },
  { name: "Customers", path: "/customers", icon: UserCircle, color: "#22c55e" },
  { name: "Stock", path: "/stock", icon: Boxes, color: "#a78bfa" },
  { name: "Reports", path: "/reports", icon: FileBarChart2, color: "#facc15" },
  
  
];

export default function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700&display=swap');

        .ims-sidebar * {
          font-family: 'Outfit', sans-serif;
          box-sizing: border-box;
        }

        .ims-sidebar {
          background: linear-gradient(160deg, #0d1526 0%, #0a0f1e 60%, #080c18 100%);
          position: relative;
          overflow: hidden;
        }

        .ims-sidebar::before {
          content: '';
          position: absolute;
          top: -60px;
          left: -40px;
          width: 200px;
          height: 200px;
          background: radial-gradient(circle, rgba(37,99,235,0.12) 0%, transparent 70%);
          pointer-events: none;
          z-index: 0;
        }
        .ims-sidebar::after {
          content: '';
          position: absolute;
          bottom: 80px;
          right: -60px;
          width: 180px;
          height: 180px;
          background: radial-gradient(circle, rgba(124,58,237,0.1) 0%, transparent 70%);
          pointer-events: none;
          z-index: 0;
        }

        .sidebar-content {
          position: relative;
          z-index: 1;
          display: flex;
          flex-direction: column;
          height: 100%;
        }

        .top-accent {
          height: 3px;
          background: linear-gradient(90deg, #1d4ed8, #7c3aed, #db2777, #1d4ed8);
          background-size: 200% 100%;
          animation: shimmer 4s ease infinite;
        }
        @keyframes shimmer {
          0% { background-position: 0% 0%; }
          50% { background-position: 100% 0%; }
          100% { background-position: 0% 0%; }
        }

        .sidebar-header {
          display: flex;
          align-items: center;
          padding: 14px 14px 10px;
          gap: 10px;
          transition: padding 0.3s ease;
        }
        .sidebar-header.collapsed { justify-content: center; padding: 14px 0 10px; }

        .logo-mark {
          width: 34px;
          height: 34px;
          border-radius: 10px;
          background: linear-gradient(135deg, #1d4ed8 0%, #7c3aed 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          box-shadow: 0 4px 16px rgba(37,99,235,0.4);
        }

        .logo-title {
          color: #f1f5f9;
          font-size: 16px;
          font-weight: 700;
          letter-spacing: -0.3px;
          white-space: nowrap;
          line-height: 1.2;
        }
        .logo-subtitle {
          color: #3b5070;
          font-size: 10px;
          font-weight: 500;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          white-space: nowrap;
        }

        .toggle-btn {
          margin-left: auto;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.07);
          color: #64748b;
          cursor: pointer;
          border-radius: 8px;
          width: 28px;
          height: 28px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          transition: all 0.2s ease;
        }
        .toggle-btn:hover {
          background: rgba(255,255,255,0.09);
          color: #94a3b8;
        }

        .divider {
          height: 1px;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.07), transparent);
          margin: 4px 14px 12px;
        }

        .section-label {
          color: #4a6380;
          font-size: 9.5px;
          font-weight: 600;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          padding: 0 16px;
          margin-bottom: 6px;
        }

        .nav-list {
          display: flex;
          flex-direction: column;
          gap: 2px;
          padding: 0 10px;
          flex: 1;
        }

        .nav-item {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 9px 11px;
          border-radius: 11px;
          text-decoration: none;
          color: #475569;
          background: transparent;
          border: 1px solid transparent;
          transition: all 0.2s ease;
          position: relative;
          overflow: hidden;
        }
        .nav-item.collapsed-item { justify-content: center; padding: 10px; }
        .nav-item:hover {
          color: #e2e8f0;
          background: rgba(255,255,255,0.04);
          border-color: rgba(255,255,255,0.06);
        }
        .nav-item.active {
          color: #fff;
          border-color: rgba(255,255,255,0.07);
        }

        .nav-glow {
          position: absolute;
          inset: 0;
          border-radius: 11px;
          opacity: 0;
          transition: opacity 0.3s ease;
          pointer-events: none;
        }
        .nav-item.active .nav-glow { opacity: 1; }

        .active-bar {
          position: absolute;
          left: 0;
          top: 20%;
          height: 60%;
          width: 3px;
          border-radius: 0 3px 3px 0;
          opacity: 0;
          transition: opacity 0.2s ease;
        }
        .nav-item.active .active-bar { opacity: 1; }

        .icon-wrap {
          width: 30px;
          height: 30px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          background: rgba(255,255,255,0.04);
          transition: all 0.2s ease;
        }

        .nav-text {
          font-size: 15px;
          font-weight: 500;
          white-space: nowrap;
          flex: 1;
        }
        .nav-item.active .nav-text { font-weight: 600; }

        .active-pip {
          width: 5px;
          height: 5px;
          border-radius: 50%;
          opacity: 0;
          flex-shrink: 0;
          transition: opacity 0.2s ease;
          margin-left: auto;
        }
        .nav-item.active .active-pip { opacity: 1; }

        .sidebar-footer {
          padding: 12px 14px;
          border-top: 1px solid rgba(255,255,255,0.05);
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .sidebar-footer.collapsed-footer { justify-content: center; padding: 12px 0; }

        .avatar {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: linear-gradient(135deg, #1e40af, #5b21b6);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 11px;
          font-weight: 700;
          color: white;
          flex-shrink: 0;
          border: 1.5px solid rgba(255,255,255,0.1);
          box-shadow: 0 2px 10px rgba(37,99,235,0.3);
        }

        .footer-name {
          color: #cbd5e1;
          font-size: 14px;
          font-weight: 600;
          white-space: nowrap;
          line-height: 1.3;
          margin: 0;
        }
        .footer-copy {
          color: #2d3f55;
          font-size: 10px;
          white-space: nowrap;
          margin: 0;
        }

        .status-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #22c55e;
          box-shadow: 0 0 6px #22c55e;
          margin-left: auto;
          flex-shrink: 0;
          animation: pulse-dot 2.5s ease infinite;
        }
        @keyframes pulse-dot {
          0%, 100% { box-shadow: 0 0 6px #22c55e; }
          50% { box-shadow: 0 0 14px #22c55e; }
        }
      `}</style>

      <aside
        className="ims-sidebar"
        style={{
          width: collapsed ? "72px" : "280px",
          height: "100vh",
          borderRight: "1px solid rgba(255,255,255,0.05)",
          flexShrink: 0,
          transition: "width 0.3s cubic-bezier(0.4,0,0.2,1)",
          overflow: "hidden",
        }}
      >
        <div className="sidebar-content">
          <div className="top-accent" />

          {/* Header */}
          <div className={`sidebar-header ${collapsed ? "collapsed" : ""}`}>
            <div className="logo-mark">
              <Boxes size={16} color="white" />
            </div>

            {!collapsed && (
              <div>
                <div className="logo-title">IMS Dashboard</div>
                <div className="logo-subtitle">Inventory System</div>
              </div>
            )}

            <button
              className="toggle-btn"
              onClick={() => setCollapsed(!collapsed)}
              title={collapsed ? "Expand" : "Collapse"}
              style={{ marginLeft: collapsed ? 0 : "auto" }}
            >
              {collapsed ? <Menu size={13} /> : <ChevronLeft size={13} />}
            </button>
          </div>

          <div className="divider" />

          {!collapsed && <span className="section-label">Navigation</span>}

          {/* Nav Items */}
          <nav className="nav-list">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.path;
              const isHovered = hoveredItem === item.name;

              return (
                <Link
                  key={item.name}
                  href={item.path}
                  title={collapsed ? item.name : undefined}
                  className={`nav-item ${collapsed ? "collapsed-item" : ""} ${isActive ? "active" : ""}`}
                  onMouseEnter={() => setHoveredItem(item.name)}
                  onMouseLeave={() => setHoveredItem(null)}
                >
                  {/* Colored glow bg */}
                  <div
                    className="nav-glow"
                    style={{
                      background: `linear-gradient(135deg, ${item.color}18 0%, transparent 70%)`,
                    }}
                  />

                  {/* Active left bar */}
                  <div className="active-bar" style={{ background: item.color }} />

                  {/* Icon */}
                  <div
                    className="icon-wrap"
                    style={{
                      color: isActive || isHovered ? item.color : "#6b8aaa",
                      boxShadow: isActive ? `0 0 12px ${item.color}28` : "none",
                      background: isActive
                        ? `${item.color}14`
                        : isHovered
                        ? "rgba(255,255,255,0.06)"
                        : "rgba(255,255,255,0.03)",
                    }}
                  >
                    <Icon size={15} />
                  </div>

                  {/* Label + pip */}
                  {!collapsed && (
                    <>
                      <span
                        className="nav-text"
                        style={{
                          color: isActive ? "#f1f5f9" : isHovered ? "#e2e8f0" : "#8ba3be",
                        }}
                      >
                        {item.name}
                      </span>
                      <div
                        className="active-pip"
                        style={{
                          background: item.color,
                          boxShadow: `0 0 6px ${item.color}`,
                        }}
                      />
                    </>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Footer */}
          <div className={`sidebar-footer ${collapsed ? "collapsed-footer" : ""}`}>
            <div className="avatar">AD</div>
            {!collapsed && (
              <>
                <div>
                  <p className="footer-name">Admin</p>
                  <p className="footer-copy">© 2026 IMS</p>
                </div>
                <div className="status-dot" title="Online" />
              </>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
