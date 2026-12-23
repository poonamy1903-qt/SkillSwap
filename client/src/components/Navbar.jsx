import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { ArrowLeftRight, LogOut, Menu, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const NAV_LINKS = [
  { to: "/dashboard", label: "Overview" },
  { to: "/matches", label: "Discover People" },
  { to: "/requests", label: "My Exchanges" },
  { to: "/reviews", label: "Reviews" },
  { to: "/profile", label: "My Skills" },
];

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate("/");
  };

  const linkClass = ({ isActive }) =>
    `rounded-lg px-3 py-2 text-sm font-medium transition ${
      isActive
        ? "bg-[#E9E5F8] text-[#6257C8]"
        : "text-[#777782] hover:bg-white hover:text-[#292936]"
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-[#E9E7E2] bg-[#F7F6F2]/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          to={isAuthenticated ? "/dashboard" : "/"}
          className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-[#292936]"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#252638] text-white">
            <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
          </span>
          <span>SkillSwap</span>
        </Link>

        {isAuthenticated ? (
          <>
            <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
              {NAV_LINKS.map((item) => (
                <NavLink key={item.to} to={item.to} className={linkClass}>
                  {item.label}
                </NavLink>
              ))}
            </nav>

            <div className="hidden items-center gap-3 md:flex">
              <span className="text-sm font-medium text-[#292936]">
                {user?.name?.split(" ")[0]}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E9E7E2] bg-white px-3 py-1.5 text-sm font-medium text-[#292936] transition hover:bg-slate-50"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Logout
              </button>
            </div>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              aria-expanded={menuOpen}
              className="rounded-lg p-2 text-[#292936] hover:bg-white md:hidden"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </>
        ) : (
          <nav className="flex items-center gap-2.5" aria-label="Auth navigation">
            <Link
              to="/login"
              className="rounded-lg px-3.5 py-2 text-sm font-medium text-[#292936] transition hover:bg-white"
            >
              Sign in
            </Link>
            <Link
              to="/register"
              className="rounded-lg bg-[#6257C8] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#5146B5]"
            >
              Get Started
            </Link>
          </nav>
        )}
      </div>

      {isAuthenticated && menuOpen && (
        <div className="border-t border-[#E9E7E2] bg-white px-4 py-3 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={linkClass}
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </NavLink>
            ))}
            <button
              type="button"
              onClick={handleLogout}
              className="mt-2 flex items-center gap-2 rounded-lg border border-[#E9E7E2] px-3 py-2 text-left text-sm font-medium text-[#292936]"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Logout
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
