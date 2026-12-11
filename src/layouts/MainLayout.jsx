import { useEffect, useState } from "react";
import {
  Link,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function MainLayout() {
  const { isAuthenticated, logout, user } = useAuth();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  const base =
    "rounded-lg px-3 py-2 text-sm font-medium transition active:scale-[.97]";

  const link = ({ isActive }) =>
    `${base} ${
      isActive
        ? "bg-adire-50 text-adire-700"
        : "text-ink/70 hover:bg-adire-50/60 hover:text-adire-700"
    }`;

  const adminLink = ({ isActive }) =>
    `${base} font-semibold ${
      isActive
        ? "bg-marigold-500/25 text-adire-900"
        : "text-amber-800 hover:bg-marigold-500/15"
    }`;

  const out = () => {
    logout();
    setOpen(false);
    navigate("/");
  };

  const bar = "block h-0.5 w-6 bg-ink transition duration-200";

  return (
    <div className="flex min-h-screen flex-col">
      <header
        className={`sticky top-0 z-30 border-b border-adire-100 bg-paper/90 backdrop-blur transition-shadow duration-300 ${
          scrolled ? "shadow-lift" : ""
        }`}
      >
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <Link
            to="/"
            className="font-display text-2xl font-extrabold text-adire-900 transition active:scale-[.97]"
          >
            Who<span className="text-marigold-600">Sabi</span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            <NavLink to="/services" className={link}>
              Find services
            </NavLink>

            {isAuthenticated ? (
              <>
                <NavLink to="/dashboard" className={link}>
                  Dashboard
                </NavLink>

                {user?.role === "admin" && (
                  <NavLink to="/admin" className={adminLink}>
                    Admin Dashboard
                  </NavLink>
                )}

                <button onClick={out} className="btn btn-ghost">
                  Log out
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login" className={link}>
                  Log in
                </NavLink>
                <Link to="/register" className="btn btn-primary ml-2">
                  Join WhoSabi
                </Link>
              </>
            )}
          </nav>

          <button
            className="rounded-lg p-2 transition active:scale-95 md:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            <span className={`${bar} ${open ? "translate-y-2 rotate-45" : ""}`} />
            <span className={`${bar} mt-1.5 ${open ? "opacity-0" : ""}`} />
            <span className={`${bar} mt-1.5 ${open ? "-translate-y-2 -rotate-45" : ""}`} />
          </button>
        </div>

        {open && (
          <div className="animate-fade flex flex-col gap-1 border-t border-adire-100 px-4 py-3 md:hidden">
            <NavLink to="/services" className={link}>
              Find services
            </NavLink>

            {isAuthenticated ? (
              <>
                <NavLink to="/dashboard" className={link}>
                  Dashboard
                </NavLink>

                <NavLink to="/dashboard/profile">
                  My Profile
                </NavLink>

                {user?.role === "admin" && (
                  <NavLink to="/admin" className={adminLink}>
                    Admin Dashboard
                  </NavLink>
                )}

                <button onClick={out} className={`${link({ isActive: false })} text-left`}>
                  Log out
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login" className={link}>
                  Log in
                </NavLink>
                <NavLink to="/register" className={link}>
                  Join WhoSabi
                </NavLink>
              </>
            )}
          </div>
        )}
      </header>

      <main key={pathname} className="flex-1 animate-fade">
        <Outlet />
      </main>

      <footer className="border-t border-adire-100 py-8 text-center text-sm text-ink/50">
        © {new Date().getFullYear()} WhoSabi. Skilled people, found fast.
        {user?.email && (
          <span className="block">Signed in as {user.email}</span>
        )}
      </footer>
    </div>
  );
}