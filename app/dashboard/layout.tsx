"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  BookOpen,
  ClipboardList,
  BarChart2,
  Settings,
  ChevronsLeft,
  ChevronsRight,
  Bell,
  Search,
  Sun,
  Moon,
  LogOut,
  ChevronDown,
  User,
  Menu,
  X,
  Zap,
} from "lucide-react";
import useStore from "@/store/useStore";
import { useSessions } from "@/hookes/useSession";

const NAV = [
  {
    section: "Main",
    items: [
      { label: "Overview",  icon: LayoutDashboard, href: "/dashboard" },
      { label: "Learn",     icon: BookOpen,        href: "/dashboard/learning" },
      { label: "Practice",  icon: ClipboardList,   href: "/dashboard/tests" },
      { label: "Analytics", icon: BarChart2,        href: "/dashboard/analytics" },
    ],
  },
  {
    section: "Account",
    items: [
      { label: "Settings",  icon: Settings,        href: "/dashboard/settings" },
    ],
  },
];

// Pages where topbar search/actions are hidden (exam taking)
const CLEAN_PAGES = ["/take-exam"];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const userId = useStore((s: any) => s.userId);

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  const isCleanPage = CLEAN_PAGES.some((p) => pathname?.startsWith(p));

  useEffect(() => {
    setMounted(true);
    const saved = localStorage.getItem("passcbt-theme") as "dark" | "light" | null;
    if (saved) {
      setTheme(saved);
      document.documentElement.setAttribute("data-theme", saved);
    }
    const savedCollapsed = localStorage.getItem("sidebar-collapsed");
    if (savedCollapsed === "1") setCollapsed(true);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("passcbt-theme", next);
  };

  const toggleCollapse = () => {
    const next = !collapsed;
    setCollapsed(next);
    localStorage.setItem("sidebar-collapsed", next ? "1" : "0");
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login-student");
  };

  const isActive = (href: string) =>
    href === "/dashboard"
      ? pathname === "/dashboard"
      : pathname?.startsWith(href);

  if (!mounted) return null;

  const SidebarContent = () => (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      {/* Logo */}
      <div style={{
        padding: collapsed ? "20px 0" : "20px 20px",
        display: "flex",
        alignItems: "center",
        justifyContent: collapsed ? "center" : "space-between",
        borderBottom: "1px solid var(--border)",
        minHeight: 64,
      }}>
        {!collapsed && (
          <Link href="/dashboard" style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none" }}>
            <div style={{
              width: 32, height: 32, borderRadius: 9,
              background: "var(--green)",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <Zap size={17} color="#fff" strokeWidth={2.5} />
            </div>
            <span style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 16, color: "var(--t1)" }}>
              PassCBT
            </span>
          </Link>
        )}
        {collapsed && (
          <div style={{
            width: 32, height: 32, borderRadius: 9,
            background: "var(--green)",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <Zap size={17} color="#fff" strokeWidth={2.5} />
          </div>
        )}
        {/* Desktop collapse toggle */}
        <button
          onClick={toggleCollapse}
          className="btn-ghost"
          style={{
            padding: 0, width: 28, height: 28, borderRadius: "var(--r-sm)",
            display: "flex", alignItems: "center", justifyContent: "center",
            marginLeft: collapsed ? 0 : 0,
          }}
        >
          {collapsed
            ? <ChevronsRight size={14} color="var(--t3)" />
            : <ChevronsLeft size={14} color="var(--t3)" />
          }
        </button>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, overflowY: "auto", padding: "10px 0" }}>
        {NAV.map((section) => (
          <div key={section.section}>
            {!collapsed && (
              <div className="nav-section-label">{section.section}</div>
            )}
            {section.items.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`nav-item ${active ? "active" : ""}`}
                  style={collapsed ? { justifyContent: "center", padding: "9px 0", margin: "1px 10px" } : {}}
                  title={collapsed ? item.label : undefined}
                >
                  <item.icon size={17} className="icon" />
                  {!collapsed && <span>{item.label}</span>}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Bottom — user */}
      <div style={{
        padding: collapsed ? "16px 10px" : "16px 16px",
        borderTop: "1px solid var(--border)",
      }}>
        <div
          onClick={() => !collapsed && setUserMenuOpen((o) => !o)}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "8px 8px",
            borderRadius: "var(--r-md)",
            cursor: "pointer",
            background: userMenuOpen ? "var(--elevated)" : "transparent",
            transition: "background 0.15s",
            justifyContent: collapsed ? "center" : undefined,
          }}
        >
          <div style={{
            width: 30, height: 30, borderRadius: "50%",
            background: "linear-gradient(135deg, var(--green), #006B4F)",
            display: "flex", alignItems: "center", justifyContent: "center",
            flexShrink: 0,
          }}>
            <User size={14} color="#fff" />
          </div>
          {!collapsed && (
            <>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: "var(--t1)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  My Account
                </div>
                <div style={{ fontSize: 11, color: "var(--t3)" }}>Student</div>
              </div>
              <ChevronDown size={14} color="var(--t3)" style={{ transform: userMenuOpen ? "rotate(180deg)" : "none", transition: "transform 0.15s", flexShrink: 0 }} />
            </>
          )}
        </div>

        {/* User dropdown */}
        {userMenuOpen && !collapsed && (
          <div style={{
            marginTop: 4, background: "var(--elevated)",
            border: "1px solid var(--border)", borderRadius: "var(--r-md)", overflow: "hidden",
          }}>
            <Link href="/dashboard/settings" style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", color: "var(--t2)", fontSize: 13, textDecoration: "none", transition: "background 0.12s" }}
              className="hover:bg-[var(--border)]"
            >
              <Settings size={14} /> Settings
            </Link>
            <button
              onClick={handleLogout}
              style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", color: "#F43F5E", fontSize: 13, width: "100%", background: "none", border: "none", cursor: "pointer", transition: "background 0.12s" }}
            >
              <LogOut size={14} /> Sign out
            </button>
          </div>
        )}
      </div>
    </div>
  );

  if (isCleanPage) {
    return <div>{children}</div>;
  }

  return (
    <div className="dashboard-root">
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 39 }}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`sidebar ${collapsed ? "collapsed" : ""} ${mobileOpen ? "mobile-open" : ""}`}
        style={{
          background: "var(--raised)",
          borderRight: "1px solid var(--border)",
        }}
      >
        <SidebarContent />
      </aside>

      {/* Main */}
      <div className={`main-content ${collapsed ? "sidebar-collapsed" : ""}`}>
        {/* Topbar */}
        <header className="topbar">
          {/* Mobile menu button */}
          <button
            className="btn-ghost"
            style={{ display: "none", padding: "0 8px" }}
            onClick={() => setMobileOpen(true)}
            id="mobile-menu-btn"
          >
            <Menu size={18} />
          </button>

          {/* Breadcrumb / page title */}
          <div style={{ flex: 1 }}>
            <TopbarTitle pathname={pathname} />
          </div>

          {/* Actions */}
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <button className="btn-ghost" onClick={toggleTheme} style={{ padding: "0 9px", height: 34 }}>
              {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
            </button>
            <Link href="/dashboard/settings" className="btn-ghost" style={{ padding: "0 9px", height: 34, position: "relative" }}>
              <Bell size={15} />
              <span style={{
                position: "absolute", top: 5, right: 5,
                width: 7, height: 7, borderRadius: "50%",
                background: "var(--danger)",
                border: "1.5px solid var(--raised)",
              }} />
            </Link>
          </div>
        </header>

        {/* Page */}
        <main className="page-content animate-in">
          {children}
        </main>
      </div>

      {/* Mobile CSS */}
      <style>{`
        @media (max-width: 768px) {
          #mobile-menu-btn { display: flex !important; }
          .sidebar { transform: translateX(-100%); }
          .sidebar.mobile-open { transform: translateX(0) !important; }
          .main-content { margin-left: 0 !important; }
        }
      `}</style>
    </div>
  );
}

function TopbarTitle({ pathname }: { pathname: string }) {
  const map: Record<string, string> = {
    "/dashboard": "Overview",
    "/dashboard/learning": "Learn",
    "/dashboard/tests": "Practice",
    "/dashboard/analytics": "Analytics",
    "/dashboard/settings": "Settings",
    "/dashboard/plan": "Study Plan",
  };
  const title = Object.entries(map).find(([k]) => pathname?.startsWith(k))?.[1] ?? "Dashboard";
  return (
    <span style={{ fontFamily: "var(--font-display)", fontWeight: 600, fontSize: 15, color: "var(--t1)" }}>
      {title}
    </span>
  );
}
