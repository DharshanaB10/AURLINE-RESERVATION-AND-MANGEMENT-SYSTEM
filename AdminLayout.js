import { useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import {
  LayoutDashboard, PlaneTakeoff, Building2, MapPinned, Component,
  Armchair, ClipboardList, CreditCard, Ticket, Users, Menu, X, FileBarChart2,
  ShieldAlert,
} from "lucide-react";

const links = [
  { to: "/admin", label: "Dashboard", end: true, icon: LayoutDashboard },
  { to: "/admin/flights", label: "Flights", icon: PlaneTakeoff },
  { to: "/admin/airlines", label: "Airlines", icon: Building2 },
  { to: "/admin/airports", label: "Airports", icon: MapPinned },
  { to: "/admin/aircrafts", label: "Aircrafts", icon: Component },
  { to: "/admin/seats", label: "Seats", icon: Armchair },
  { to: "/admin/bookings", label: "Bookings", icon: ClipboardList },
  { to: "/admin/payments", label: "Payments", icon: CreditCard },
  { to: "/admin/payment-report", label: "Payment Report", icon: FileBarChart2 },
  { to: "/admin/risk-watch", label: "Risk Watch", icon: ShieldAlert },
  { to: "/admin/tickets", label: "Tickets", icon: Ticket },
  { to: "/admin/users", label: "Users", icon: Users },
];

export default function AdminLayout() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const current = links.find((l) =>
    l.end ? location.pathname === l.to : location.pathname.startsWith(l.to)
  );

  return (
    <div className={`admin-layout ${open ? "sidebar-open" : ""}`}>
      <aside className="admin-sidebar">
        <div className="admin-sidebar-brand">
          <span className="admin-sidebar-logo"><PlaneTakeoff size={20} /></span>
          <h3 className="admin-sidebar-title">SkyWings Admin</h3>
        </div>
        <nav>
          {links.map((l) => {
            const Icon = l.icon;
            return (
              <NavLink key={l.to} to={l.to} end={l.end} onClick={() => setOpen(false)}>
                <Icon size={18} />
                <span>{l.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </aside>

      {open && <div className="admin-sidebar-scrim" onClick={() => setOpen(false)} />}

      <div className="admin-main">
        <header className="admin-topbar">
          <button
            type="button"
            className="admin-menu-btn"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
          <h2 className="admin-topbar-title">{current?.label || "Admin"}</h2>
        </header>
        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
