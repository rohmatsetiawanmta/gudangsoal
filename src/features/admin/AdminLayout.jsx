// src/features/admin/AdminLayout.jsx
import { useState, useEffect } from "react";
import { Outlet, NavLink, useNavigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard, BookOpen, FolderTree, LogOut, ChevronRight,
  PanelLeftClose, PanelLeftOpen, Users, Flag, Inbox,
  ScrollText, Menu, X, MessageCircle, Dumbbell, GraduationCap, BarChart2, Share2, Map, Bug, Activity, PenTool, Package, Settings, Receipt, MonitorPlay,
} from "lucide-react";
import { useAuthStore } from "../auth/authStore";
import useWindowWidth from "../../hooks/useWindowWidth";

// ── Menu structure ────────────────────────────────────────────────────────────
// { type: "link", ... } or { type: "section", label }

const MENU = [
  { type: "link", to: "/admin",          label: "Dashboard",       icon: LayoutDashboard, end: true },

  { type: "section", label: "Kelola" },
  { type: "link", to: "/admin/struktur", label: "Struktur", icon: FolderTree },
  { type: "link", to: "/admin/soal",     label: "Soal",     icon: BookOpen,      end: true, activeFor: ["/admin/soal/tambah", "/admin/soal/edit", "/admin/soal/bulk-import"] },
  { type: "link", to: "/admin/materi",   label: "Materi",   icon: GraduationCap, end: true, activeFor: ["/admin/materi/tambah", "/admin/materi/edit", "/admin/materi/bulk-import"] },
  { type: "link", to: "/admin/materi-interaktif", label: "Materi Interaktif", icon: MonitorPlay, end: true, activeFor: ["/admin/materi-interaktif/"] },
  { type: "link", to: "/admin/paket",    label: "Paket",    icon: Package,       end: true, activeFor: ["/admin/paket/tambah", "/admin/paket/"] },
  { type: "link", to: "/admin/latihan",  label: "Latihan",  icon: Dumbbell },
  { type: "link", to: "/admin/transaksi", label: "Transaksi", icon: Receipt },
  { type: "section", label: "Analitik" },
  { type: "link", to: "/admin/views",        label: "Views",        icon: BarChart2 },
  { type: "link", to: "/admin/shares",       label: "Shares",       icon: Share2 },
  { type: "link", to: "/admin/active-users", label: "Active Users", icon: Activity },

  { type: "section", label: "Komunitas" },
  { type: "link", to: "/admin/users",        label: "Kelola User",   icon: Users },
  { type: "link", to: "/admin/reports",      label: "Laporan Soal",  icon: Flag },
  { type: "link", to: "/admin/soal-requests",label: "Request Soal",  icon: Inbox },
  { type: "link", to: "/admin/feedback",     label: "Masukan User",  icon: MessageCircle },

  { type: "section", label: "Sistem" },
  { type: "link", to: "/admin/changelog", label: "Changelog",  icon: ScrollText },
  { type: "link", to: "/admin/roadmap",   label: "Roadmap",    icon: Map },
  { type: "link", to: "/admin/bugs",      label: "Bug List",   icon: Bug },
  { type: "link", to: "/admin/whiteboard",label: "Whiteboard", icon: PenTool },
  { type: "link", to: "/admin/settings",  label: "Pengaturan", icon: Settings },
];

// ── SidebarLink ───────────────────────────────────────────────────────────────

function SidebarLink({ to, label, icon: Icon, end, activeFor, collapsed, onClick }) {
  const location = useLocation();
  const [hovered, setHovered] = useState(false);
  const extraActive = activeFor?.some(p => location.pathname.startsWith(p)) ?? false;
  return (
    <NavLink to={to} end={end} onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      title={collapsed ? label : undefined}
      style={({ isActive }) => {
        const active = isActive || extraActive;
        return {
          display: "flex", alignItems: "center",
          gap: collapsed ? 0 : "10px",
          padding: "9px 10px",
          borderRadius: "10px",
          textDecoration: "none",
          fontSize: "13.5px",
          fontWeight: "500",
          transition: "all .15s",
          justifyContent: collapsed ? "center" : "flex-start",
          background: active ? "rgba(232,76,43,0.15)" : hovered ? "rgba(255,255,255,0.06)" : "transparent",
          color: active ? "#e84c2b" : hovered ? "rgba(255,255,255,0.9)" : "rgba(255,255,255,0.6)",
        };
      }}>
      <Icon size={17} />
      {!collapsed && label}
    </NavLink>
  );
}

// ── SidebarSection label ──────────────────────────────────────────────────────

function SectionLabel({ label, collapsed }) {
  if (collapsed) {
    return <div style={{ height: "1px", background: "rgba(255,255,255,0.07)", margin: "6px 8px" }} />;
  }
  return (
    <div style={{ padding: "10px 10px 4px", fontSize: "10px", fontWeight: "700", color: "rgba(255,255,255,0.25)", textTransform: "uppercase", letterSpacing: ".1em" }}>
      {label}
    </div>
  );
}

// ── SidebarGroup (collapsible) ────────────────────────────────────────────────

function SidebarGroup({ label, icon: Icon, children: groupChildren, collapsed, onClick }) {
  const location = useLocation();
  const isChildActive = groupChildren.some(child => {
    const direct = child.end ? location.pathname === child.to : location.pathname.startsWith(child.to);
    const extra = child.activeFor?.some(p => location.pathname.startsWith(p)) ?? false;
    return direct || extra;
  });
  const [open, setOpen] = useState(isChildActive);
  useEffect(() => { if (isChildActive) setOpen(true); }, [location.pathname]);

  if (collapsed) {
    return groupChildren.map(child => (
      <SidebarLink key={child.to} {...child} collapsed={true} onClick={onClick} />
    ));
  }

  return (
    <div>
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          display: "flex", alignItems: "center", gap: "10px",
          padding: "9px 10px", borderRadius: "10px", width: "100%",
          border: "none", background: isChildActive ? "rgba(232,76,43,0.1)" : "transparent",
          color: isChildActive ? "#e84c2b" : "rgba(255,255,255,0.6)",
          cursor: "pointer", fontSize: "13.5px", fontWeight: "500",
          fontFamily: "inherit", textAlign: "left", transition: "all .15s",
        }}
        onMouseEnter={e => {
          if (!isChildActive) { e.currentTarget.style.background = "rgba(255,255,255,0.06)"; e.currentTarget.style.color = "rgba(255,255,255,0.9)"; }
        }}
        onMouseLeave={e => {
          if (!isChildActive) { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "rgba(255,255,255,0.6)"; }
        }}
      >
        <Icon size={17} />
        <span style={{ flex: 1 }}>{label}</span>
        <ChevronRight size={13} style={{ transform: open ? "rotate(90deg)" : "none", transition: "transform .2s", opacity: 0.5, flexShrink: 0 }} />
      </button>
      {open && (
        <div style={{ marginLeft: "8px", borderLeft: "1px solid rgba(255,255,255,0.08)", paddingLeft: "4px", marginBottom: "2px" }}>
          {groupChildren.map(child => (
            <SidebarLink key={child.to} {...child} collapsed={false} onClick={onClick} />
          ))}
        </div>
      )}
    </div>
  );
}

// ── Main Layout ───────────────────────────────────────────────────────────────

export default function AdminLayout() {
  const navigate  = useNavigate();
  const location  = useLocation();
  const { user, logout } = useAuthStore();
  const width     = useWindowWidth();
  const isMobile  = width <= 480;

  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [logoutHovered, setLogoutHovered] = useState(false);
  const [backHovered, setBackHovered] = useState(false);

  useEffect(() => { setDrawerOpen(false); }, [location.pathname]);
  useEffect(() => { if (!isMobile) setDrawerOpen(false); }, [isMobile]);

  const handleLogout = () => { logout(); navigate("/"); };

  const getPageTitle = () => {
    if (location.pathname === "/admin") return "Dashboard";
    if (location.pathname.startsWith("/admin/soal/tambah"))      return "Tambah Soal";
    if (location.pathname.startsWith("/admin/soal/edit"))        return "Edit Soal";
    if (location.pathname.startsWith("/admin/soal/bulk-import")) return "Bulk Import JSON";
    if (location.pathname.startsWith("/admin/soal"))             return "Kelola Soal";
    if (location.pathname.startsWith("/admin/struktur"))         return "Kelola Struktur";
    if (location.pathname.startsWith("/admin/users"))            return "Kelola User";
    if (location.pathname.startsWith("/admin/reports"))          return "Laporan Soal";
    if (location.pathname.startsWith("/admin/soal-requests"))    return "Request Soal";
    if (location.pathname.startsWith("/admin/changelog"))        return "Changelog";
    if (location.pathname.startsWith("/admin/roadmap"))          return "Roadmap";
    if (location.pathname.startsWith("/admin/transaksi"))        return "Transaksi";
    if (location.pathname.startsWith("/admin/bugs"))            return "Bug List";
    if (location.pathname.startsWith("/admin/whiteboard"))       return "Whiteboard";
    if (location.pathname.startsWith("/admin/active-users"))    return "Active Users";
    if (location.pathname.startsWith("/admin/feedback"))         return "Masukan User";
    if (location.pathname.startsWith("/admin/latihan"))          return "Kelola Latihan";
    if (location.pathname.startsWith("/admin/materi/tambah"))   return "Tambah Materi";
    if (location.pathname.startsWith("/admin/materi/edit"))     return "Edit Materi";
    if (location.pathname.startsWith("/admin/materi-interaktif/tambah")) return "Tambah Materi Interaktif";
    if (location.pathname.match(/\/admin\/materi-interaktif\/\d+\/edit/)) return "Edit Materi Interaktif";
    if (location.pathname.startsWith("/admin/materi-interaktif"))  return "Kelola Materi Interaktif";
    if (location.pathname.startsWith("/admin/materi"))          return "Kelola Materi";
    if (location.pathname.startsWith("/admin/paket/tambah"))   return "Buat Paket";
    if (location.pathname.match(/\/admin\/paket\/\d+\/edit/))  return "Edit Paket";
    if (location.pathname.match(/\/admin\/paket\/\d+/))        return "Detail Paket";
    if (location.pathname.startsWith("/admin/paket"))          return "Kelola Paket";
    if (location.pathname.startsWith("/admin/views"))           return "Views";
    if (location.pathname.startsWith("/admin/shares"))          return "Shares";
    if (location.pathname.startsWith("/admin/settings"))        return "Pengaturan";
    return "Panel";
  };

  const SidebarContent = ({ isDrawer = false }) => {
    const isCollapsed = !isDrawer && collapsed;
    return (
      <>
        {/* Logo */}
        <div style={{ padding: isCollapsed ? "20px 12px" : "20px", borderBottom: "1px solid rgba(255,255,255,0.08)", display: "flex", alignItems: "center", gap: "10px", justifyContent: isCollapsed ? "center" : "flex-start", transition: "padding .2s" }}>
          <img src="/logo.png" alt="matrohmatmath" style={{ width: "32px", height: "32px", borderRadius: "9px", flexShrink: 0 }} />
          {!isCollapsed && (
            <div>
              <div style={{ color: "white", fontWeight: "700", fontSize: "14px", whiteSpace: "nowrap" }}>matrohmatmath</div>
              <div style={{ color: "rgba(255,255,255,0.35)", fontSize: "11px", marginTop: "1px" }}>Admin Panel</div>
            </div>
          )}
          {isDrawer && (
            <button onClick={() => setDrawerOpen(false)}
              style={{ marginLeft: "auto", background: "none", border: "none", cursor: "pointer", color: "rgba(255,255,255,0.5)", display: "flex", padding: "4px" }}>
              <X size={18} />
            </button>
          )}
        </div>

        {/* Menu */}
        <nav style={{ flex: 1, padding: "10px 8px", display: "flex", flexDirection: "column", gap: "2px", overflowY: "auto" }}>
          {MENU.map((item, i) =>
            item.type === "section"
              ? <SectionLabel key={i} label={item.label} collapsed={isCollapsed} />
              : item.type === "group"
              ? <SidebarGroup key={i} {...item} collapsed={isCollapsed} onClick={isDrawer ? () => setDrawerOpen(false) : undefined} />
              : <SidebarLink key={item.to} {...item} collapsed={isCollapsed} onClick={isDrawer ? () => setDrawerOpen(false) : undefined} />
          )}
        </nav>

        {/* User + Logout */}
        <div style={{ padding: "12px 8px", borderTop: "1px solid rgba(255,255,255,0.08)" }}>
          {!isCollapsed && (
            <div style={{ display: "flex", alignItems: "center", gap: "10px", padding: "8px 10px", marginBottom: "4px" }}>
              <div style={{ width: "28px", height: "28px", borderRadius: "8px", background: "#e84c2b", display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontWeight: "700", fontSize: "12px", flexShrink: 0 }}>
                {user?.name?.[0]?.toUpperCase() || "A"}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ color: "white", fontSize: "13px", fontWeight: "600", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user?.name}</div>
                <div style={{ color: "rgba(255,255,255,0.35)", fontSize: "11px", marginTop: "1px" }}>Administrator</div>
              </div>
            </div>
          )}
          <button onClick={handleLogout}
            onMouseEnter={() => setLogoutHovered(true)}
            onMouseLeave={() => setLogoutHovered(false)}
            title={isCollapsed ? "Keluar" : undefined}
            style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: isCollapsed ? "center" : "flex-start", gap: isCollapsed ? 0 : "10px", padding: "9px 10px", borderRadius: "10px", border: "none", background: logoutHovered ? "rgba(232,76,43,0.15)" : "none", cursor: "pointer", color: logoutHovered ? "#e84c2b" : "rgba(255,255,255,0.45)", fontSize: "13.5px", fontWeight: "500", fontFamily: "inherit", transition: "all .15s", textAlign: "left" }}>
            <LogOut size={17} />
            {!isCollapsed && "Keluar"}
          </button>
        </div>
      </>
    );
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", background: "#faf9f6" }}>

      {/* ── DESKTOP SIDEBAR ── */}
      {!isMobile && (
        <aside style={{ width: collapsed ? "64px" : "220px", background: "#0f0e17", display: "flex", flexDirection: "column", flexShrink: 0, position: "sticky", top: 0, height: "100vh", transition: "width .2s ease", overflow: "hidden" }}>
          {SidebarContent({})}
        </aside>
      )}

      {/* ── MOBILE DRAWER ── */}
      {isMobile && drawerOpen && (
        <>
          <div onClick={() => setDrawerOpen(false)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 400 }} />
          <aside style={{ position: "fixed", top: 0, left: 0, width: "260px", height: "100vh", background: "#0f0e17", display: "flex", flexDirection: "column", zIndex: 401, overflowY: "auto" }}>
            {SidebarContent({ isDrawer: true })}
          </aside>
        </>
      )}

      {/* ── MAIN ── */}
      <div style={{ flex: 1, minWidth: 0, overflow: "auto" }}>
        {/* Header */}
        <div style={{ background: isMobile ? "#0f0e17" : "white", borderBottom: isMobile ? "none" : "1px solid #e2ddd5", padding: isMobile ? "0 16px" : "0 40px", height: "56px", display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, zIndex: 100 }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            {isMobile ? (
              <button onClick={() => setDrawerOpen(true)}
                style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "32px", height: "32px", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.15)", background: "rgba(255,255,255,0.08)", cursor: "pointer", color: "rgba(255,255,255,0.8)", flexShrink: 0 }}>
                <Menu size={15} />
              </button>
            ) : (
              <button onClick={() => setCollapsed(c => !c)}
                style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "32px", height: "32px", borderRadius: "8px", border: "1px solid #e2ddd5", background: "white", cursor: "pointer", color: "#6b6860", transition: "all .15s", flexShrink: 0 }}
                onMouseEnter={e => { e.currentTarget.style.background = "#f2efe8"; e.currentTarget.style.color = "#0f0e17"; }}
                onMouseLeave={e => { e.currentTarget.style.background = "white"; e.currentTarget.style.color = "#6b6860"; }}
                title={collapsed ? "Buka sidebar" : "Tutup sidebar"}>
                {collapsed ? <PanelLeftOpen size={15} /> : <PanelLeftClose size={15} />}
              </button>
            )}
            <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "13px" }}>
              <span style={{ color: isMobile ? "rgba(255,255,255,0.45)" : "#6b6860" }}>Admin</span>
              <ChevronRight size={14} color={isMobile ? "rgba(255,255,255,0.25)" : "#b4b2a9"} />
              <span style={{ color: isMobile ? "white" : "#0f0e17", fontWeight: "600" }}>{getPageTitle()}</span>
            </div>
          </div>
          <a href="/home"
            onMouseEnter={() => setBackHovered(true)}
            onMouseLeave={() => setBackHovered(false)}
            style={{ fontSize: "13px", color: isMobile ? (backHovered ? "white" : "rgba(255,255,255,0.5)") : (backHovered ? "#0f0e17" : "#6b6860"), textDecoration: "none", transition: "color .15s", whiteSpace: "nowrap" }}>
            {isMobile ? "← App" : "← Kembali ke App"}
          </a>
        </div>

        {/* Page content */}
        <div style={{ padding: isMobile ? "20px 16px" : "40px" }}>
          <Outlet />
        </div>
      </div>
    </div>
  );
}
