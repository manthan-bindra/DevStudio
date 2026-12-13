import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, NavLink, Outlet } from "react-router-dom";
import { logout } from "../store/authSlice";

const links = [
  { to: "/", label: "Overview" },
  { to: "/dashboard", label: "Dashboard" },
  { to: "/resume", label: "Resume" },
  { to: "/portfolio", label: "Portfolio" },
  { to: "/forms", label: "Form Maker" },
  { to: "/github", label: "GitHub" },
];

export default function Layout() {
  const [open, setOpen] = useState(false);
  const user = useSelector((state) => state.auth.user);
  const dispatch = useDispatch();

  return (
    <>
      <header className="site-header">
        <nav className="navbar container" aria-label="Main">
          <Link to="/" className="brand">DevStudio</Link>
          <button className="btn btn-outline menu-button" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            Menu
          </button>
          <ul className={open ? "nav-links open" : "nav-links"}>
            {links.map(({ to, label }) => (
              <li key={to}>
                <NavLink to={to} end={to === "/"} onClick={() => setOpen(false)}>{label}</NavLink>
              </li>
            ))}
            <li className="muted">Hi, {user}</li>
            <li>
              <button className="btn btn-outline" onClick={() => dispatch(logout())}>Sign out</button>
            </li>
          </ul>
        </nav>
      </header>
      <main className="container page">
        <Outlet />
      </main>
      <footer className="site-footer">DevStudio · Front End Engineering-II project</footer>
    </>
  );
}
