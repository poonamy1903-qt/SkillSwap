import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  ArrowLeftRight,
  Compass,
  GraduationCap,
  LayoutDashboard,
  Layers,
  LogOut,
  Menu,
  Search,
  Star,
  User,
  X,
} from "lucide-react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { getInitials } from "../utils/format";

export default function AppShell({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const searchInputRef = useRef(null);

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    let active = true;
    api
      .get("/requests", { params: { status: "pending" } })
      .then(({ data }) => {
        if (active) setPendingCount(data.requests?.length || 0);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    const trimmed = searchQuery.trim();
    navigate(trimmed ? `/matches?q=${encodeURIComponent(trimmed)}` : "/matches");
    setMobileOpen(false);
  };

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate("/");
  };

  const primaryLinks = [
    { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/matches", label: "Find Matches", icon: Compass },
    {
      to: "/requests",
      label: "My Requests",
      icon: ArrowLeftRight,
      badge: pendingCount > 0 ? pendingCount : null,
    },
    { to: "/profile", label: "My Skills", icon: Layers },
    { to: "/reviews", label: "Reviews", icon: Star },
  ];

  const navClass = ({ isActive }) =>
    `group flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
      isActive
        ? "bg-white/15 text-white shadow-sm ring-1 ring-white/10"
        : "text-indigo-100/75 hover:bg-white/10 hover:text-white"
    }`;

  const SidebarContent = () => (
    <div className="flex h-full flex-col justify-between bg-[#141538] px-4 py-5 text-white">
      <div>
        <Link
          to="/dashboard"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5 px-2 text-lg font-bold tracking-tight text-white"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-md">
            <ArrowLeftRight className="h-4.5 w-4.5 text-white" aria-hidden="true" />
          </span>
          <span>SkillSwap</span>
        </Link>

        <nav className="mt-7 space-y-1.5" aria-label="Sidebar navigation">
          {primaryLinks.map(({ to, label, icon: Icon, badge }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setMobileOpen(false)}
              className={navClass}
            >
              <span className="flex items-center gap-3">
                <Icon className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
                <span>{label}</span>
              </span>
              {badge !== null && badge !== undefined && (
                <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-indigo-500 px-1.5 text-[11px] font-bold text-white">
                  {badge}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="my-5 border-t border-white/10" />

        <nav className="space-y-1.5" aria-label="Account navigation">
          <NavLink
            to="/profile"
            onClick={() => setMobileOpen(false)}
            className={navClass}
          >
            <span className="flex items-center gap-3">
              <User className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
              <span>Profile</span>
            </span>
          </NavLink>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium text-indigo-100/75 transition hover:bg-white/10 hover:text-white"
          >
            <LogOut className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
            <span>Logout</span>
          </button>
        </nav>
      </div>

      <Link
        to="/matches"
        onClick={() => setMobileOpen(false)}
        className="mt-6 block overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-600/90 via-violet-600/90 to-indigo-800 p-4 text-center shadow-lg transition hover:brightness-110"
      >
        <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
          <GraduationCap className="h-5 w-5 text-white" aria-hidden="true" />
        </div>
        <p className="mt-2.5 text-sm font-bold text-white">Swap Skills</p>
        <p className="mt-0.5 text-xs text-indigo-100/80">Learn · Teach · Grow</p>
      </Link>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#f5f6fb]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">
        <div className="sticky top-0 h-screen">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 w-64 max-w-[80vw]">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close sidebar"
              className="absolute right-3 top-4 rounded-lg p-1.5 text-white/70 hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 px-4 py-3 backdrop-blur sm:px-8">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
            <div className="flex flex-1 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation menu"
                className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>

              <form onSubmit={handleSearchSubmit} className="relative w-full max-w-md">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  ref={searchInputRef}
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search skills or people..."
                  aria-label="Search skills or people"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/80 py-2 pl-10 pr-16 text-sm text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
                <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-400 sm:inline-block">
                  Ctrl + K
                </kbd>
              </form>
            </div>

            <Link
              to="/profile"
              className="flex items-center gap-2.5 rounded-xl px-2 py-1 transition hover:bg-slate-100"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-indigo-600 to-violet-600 text-xs font-bold text-white shadow-sm">
                {getInitials(user?.name)}
              </span>
              <span className="hidden text-sm font-semibold text-slate-800 sm:inline">
                {user?.name}
              </span>
            </Link>
          </div>
        </header>

        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}
