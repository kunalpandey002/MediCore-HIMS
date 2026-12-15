
import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  Activity, LayoutDashboard, Users, Stethoscope, CalendarDays,
  ClipboardPlus, BedDouble, Building2, Receipt, CreditCard,
  FileCheck2, ChartNoAxesCombined, Menu, X, LogOut, Bell,
  Search, Settings, ChevronDown
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import "../styles/layout.css";
import Footer from "../components/common/Footer";
const navigation = [
  {
    title: "OVERVIEW",
    items: [
      { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard }
    ]
  },
  {
    title: "HOSPITAL",
    items: [
      { label: "Patients", path: "/patients", icon: Users },
      { label: "Doctors", path: "/doctors", icon: Stethoscope },
      { label: "Appointments", path: "/appointments", icon: CalendarDays },
      { label: "Consultation", path: "/consultations", icon: ClipboardPlus },
      { label: "Admissions", path: "/admissions", icon: Building2 },
      { label: "Beds & Wards", path: "/beds", icon: BedDouble }
    ]
  },
  {
    title: "FINANCE & RECORDS",
    items: [
      { label: "Billing", path: "/billing", icon: Receipt },
      { label: "Payments", path: "/payments", icon: CreditCard },
      { label: "Discharge", path: "/discharge", icon: FileCheck2 },
      { label: "Reports", path: "/reports", icon: ChartNoAxesCombined }
    ]
  }
];

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="dashboard-shell">
      {sidebarOpen && (
        <button
          className="sidebar-backdrop"
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-symbol"><Activity size={22} /></div>
          <div>
            <h2>MediCore</h2>
            <span>HOSPITAL SYSTEM</span>
          </div>
          <button
            className="mobile-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-status">
          <span className="status-indicator" />
          System operational
        </div>

        <nav className="sidebar-navigation">
          {navigation.map((group) => (
            <div className="nav-group" key={group.title}>
              <p className="nav-heading">{group.title}</p>
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === "/dashboard"}
                    className={({ isActive }) =>
                      `nav-link ${isActive ? "nav-link-active" : ""}`
                    }
                    onClick={() => setSidebarOpen(false)}
                  >
                    <Icon size={18} strokeWidth={1.8} />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <NavLink to="/settings" className="nav-link">
            <Settings size={18} />
            <span>Settings</span>
          </NavLink>
          <div className="sidebar-user">
            <div className="user-avatar">
              {(user?.name || "U").charAt(0).toUpperCase()}
            </div>
            <div className="user-info">
              <strong>{user?.name || "Hospital User"}</strong>
              <span>{user?.role || "Staff"}</span>
            </div>
            <button
              className="logout-icon"
              onClick={handleLogout}
              title="Logout"
              aria-label="Logout"
            >
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </aside>

      <main className="main-panel">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="menu-toggle"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={22} />
            </button>
            <div>
              <span className="topbar-eyebrow">MEDICORE / WORKSPACE</span>
              <p>Hospital Management</p>
            </div>
          </div>

          <div className="topbar-actions">
            <div className="system-chip">
              <span className="status-indicator" />
              Live system
            </div>
            <button className="icon-button" aria-label="Notifications">
              <Bell size={19} />
              <i />
            </button>
            <div className="topbar-profile">
              <div className="user-avatar small-avatar">
                {(user?.name || "U").charAt(0).toUpperCase()}
              </div>
              <span>{user?.name || "User"}</span>
              <ChevronDown size={15} />
            </div>
          </div>
        </header>

        <section className="page-content">
          <Outlet />
        </section>
        <section className="page-content">
  <Outlet />
</section>

<Footer />
      </main>
    </div>
  );
}
