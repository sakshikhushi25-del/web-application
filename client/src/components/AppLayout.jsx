import { useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { Bell, CalendarDays, ChevronDown, Clock3, LayoutDashboard, LogOut, Menu, Pill, Plus, UserRound, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const links = [
  { to: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { to: "/medicines", label: "My medicines", icon: Pill },
  { to: "/schedule", label: "Schedule", icon: CalendarDays },
  { to: "/history", label: "Dose history", icon: Clock3 },
  { to: "/profile", label: "Profile", icon: UserRound },
];

const pageTitles = {
  "/dashboard": "Overview",
  "/medicines": "My medicines",
  "/schedule": "Today's schedule",
  "/history": "Dose history",
  "/profile": "My profile",
  "/medicines/new": "Add a medicine",
};

export default function AppLayout() {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const title = location.pathname.startsWith("/medicines/edit") ? "Edit medicine" : pageTitles[location.pathname] || "MediCare";

  const signOut = () => {
    logout();
    navigate("/");
  };

  return (
    <div className="app-shell">
      {mobileOpen && <button className="sidebar-backdrop" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}
      <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
        <div className="brand"><div className="brand-mark"><Plus size={22} strokeWidth={3} /></div><span>Medi<span>Care</span></span><button className="sidebar-close" onClick={() => setMobileOpen(false)} aria-label="Close menu"><X size={19} /></button></div>
        <div className="sidebar-caption">YOUR HEALTH</div>
        <nav className="side-nav">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} onClick={() => setMobileOpen(false)} className={({ isActive }) => `nav-link ${isActive ? "nav-link-active" : ""}`}>
              <Icon size={19} strokeWidth={1.8} /><span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-tip">
          <div className="tip-icon"><Bell size={18} /></div>
          <strong>Stay on track</strong>
          <p>Small steps every day add up to a healthier you.</p>
        </div>
        <button className="sidebar-user" onClick={() => navigate("/profile")}>
          <span className="avatar">{user?.name?.slice(0, 1).toUpperCase()}</span>
          <span className="user-copy"><strong>{user?.name}</strong><small>Personal account</small></span><ChevronDown size={16} />
        </button>
      </aside>
      <main className="main-area">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Open menu"><Menu size={21} /></button>
          <div><h1>{title}</h1><p>{new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric", year: "numeric" })}</p></div>
          <div className="topbar-actions"><button className="icon-button notification-button" aria-label="Open today's schedule" title="Today's schedule" onClick={() => navigate("/schedule")}><Bell size={19} /></button><button className="topbar-profile" onClick={() => navigate("/profile")}><span className="avatar avatar-small">{user?.name?.slice(0, 1).toUpperCase()}</span><span>{user?.name?.split(" ")[0]}</span></button><button className="icon-button logout-button" title="Log out" onClick={signOut}><LogOut size={18} /></button></div>
        </header>
        <div className="page-content"><Outlet /></div>
      </main>
    </div>
  );
}
