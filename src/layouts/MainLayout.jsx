import { useState } from "react";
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
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const link = ({ isActive }) =>
    `rounded-lg px-3 py-2 text-sm font-medium transition ${
      isActive
        ? "bg-adire-50 text-adire-700"
        : "text-ink/70 hover:text-adire-700"
    }`;

  const adminLink = ({ isActive }) =>
    `rounded-lg px-3 py-2 text-sm font-semibold transition ${
      isActive
        ? "bg-marigold-100 text-adire-900"
        : "text-marigold-700 hover:bg-marigold-50"
    }`;

  const out = () => {
    logout();
    setOpen(false);
    navigate("/");
  };

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b border-adire-100 bg-paper/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <Link
            to="/"
            className="font-display text-2xl font-extrabold text-adire-900"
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
            className="rounded-lg p-2 md:hidden"
            aria-label="Toggle menu"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            <span className="block h-0.5 w-6 bg-ink" />
            <span className="mt-1.5 block h-0.5 w-6 bg-ink" />
            <span className="mt-1.5 block h-0.5 w-6 bg-ink" />
          </button>
        </div>

        {open && (
          <div
            className="animate-fade flex flex-col gap-1 border-t border-adire-100 px-4 py-3 md:hidden"
            onClick={(e) => {
              if (e.target.closest("a")) setOpen(false);
            }}
          >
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

                <button
                  onClick={out}
                  className="px-3 py-2 text-left text-sm font-medium text-ink/70"
                >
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
