import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  ArrowLeftRight,
  Bell,
  Compass,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Star,
  Users,
  X,
} from "lucide-react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { getInitials } from "../utils/format";

export default function AppShell({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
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

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate("/");
  };

  const primaryLinks = [
    { to: "/dashboard", label: "Overview", icon: LayoutDashboard },
    { to: "/matches", label: "Discover People", icon: Compass },
    {
      to: "/requests",
      label: "My Exchanges",
      icon: ArrowLeftRight,
      badge: pendingCount > 0 ? pendingCount : null,
    },
    { to: "/profile", label: "My Skills", icon: Layers },
    { to: "/reviews", label: "Reviews", icon: Star },
  ];

  const navClass = ({ isActive }) =>
    `group relative flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
      isActive
        ? "bg-white/10 text-white"
        : "text-[#C8C7D6] hover:bg-white/5 hover:text-white"
    }`;

  const SidebarContent = () => (
    <div className="flex h-full flex-col justify-between bg-[#252638] px-4 py-6 text-white">
      <div>
        <Link
          to="/dashboard"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5 px-2 text-lg font-bold tracking-tight text-white"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#6257C8] text-white">
            <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
          </span>
          <span>SkillSwap</span>
        </Link>

        <nav className="mt-8 space-y-1" aria-label="Sidebar navigation">
          {primaryLinks.map(({ to, label, icon: Icon, badge }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setMobileOpen(false)}
              className={navClass}
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span
                      className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#E58B78]"
                      aria-hidden="true"
                    />
                  )}
                  <span className="flex items-center gap-3">
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        isActive ? "text-[#F2D98D]" : "text-[#9B9AAD]"
                      }`}
                      aria-hidden="true"
                    />
                    <span>{label}</span>
                  </span>
                  {badge !== null && badge !== undefined && (
                    <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#E58B78] px-1.5 text-[11px] font-bold text-[#252638]">
                      {badge}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="my-5 border-t border-white/10" />

        <nav className="space-y-1" aria-label="Account navigation">
          <Link
            to="/profile"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#C8C7D6] transition hover:bg-white/5 hover:text-white"
          >
            <Settings className="h-4 w-4 shrink-0 text-[#9B9AAD]" aria-hidden="true" />
            <span>Settings</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium text-[#C8C7D6] transition hover:bg-white/5 hover:text-white"
          >
            <LogOut className="h-4 w-4 shrink-0 text-[#9B9AAD]" aria-hidden="true" />
            <span>Logout</span>
          </button>
        </nav>
      </div>

      <Link
        to="/matches"
        onClick={() => setMobileOpen(false)}
        className="mt-6 block rounded-2xl border border-white/10 bg-white/5 p-4 transition hover:bg-white/10"
      >
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E9E5F8]/15 text-[#F2D98D]">
          <Users className="h-4.5 w-4.5" aria-hidden="true" />
        </div>
        <p className="mt-3 text-sm font-semibold text-white">Exchange Skills, Grow Together</p>
        <p className="mt-1 text-xs leading-relaxed text-[#A8A7B8]">
          Learn, teach, and build meaningful peer connections.
        </p>
      </Link>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F7F6F2] text-[#292936]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">
        <div className="sticky top-0 h-screen">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-[#252638]/60 backdrop-blur-sm"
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

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-[#E9E7E2] bg-[#F7F6F2]/95 px-4 py-3 backdrop-blur sm:px-8">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation menu"
                className="rounded-xl border border-[#E9E7E2] bg-white p-2 text-[#292936] hover:bg-slate-50 lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>
              <span className="text-sm font-semibold text-[#292936] lg:hidden">SkillSwap</span>
            </div>

            <div className="flex items-center gap-3">
              <Link
                to="/requests"
                aria-label="Pending exchange notifications"
                className="relative rounded-xl border border-[#E9E7E2] bg-white p-2 text-[#777782] transition hover:text-[#292936]"
              >
                <Bell className="h-4 w-4" aria-hidden="true" />
                {pendingCount > 0 && (
                  <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#E58B78]" />
                )}
              </Link>

              <Link
                to="/profile"
                className="flex items-center gap-2.5 rounded-xl border border-[#E9E7E2] bg-white px-2.5 py-1.5 transition hover:border-[#6257C8]/40"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#E9E5F8] text-xs font-bold text-[#6257C8]">
                  {getInitials(user?.name)}
                </span>
                <span className="hidden text-xs font-semibold text-[#292936] sm:inline">
                  {user?.name}
                </span>
              </Link>
            </div>
          </div>
        </header>

        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}
