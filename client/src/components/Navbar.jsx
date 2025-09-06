import { Link, NavLink, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { useAuth } from "../lib/auth.jsx";

export default function Navbar() {
  const { pathname } = useLocation();
  const [expanded, setExpanded] = useState(false);
  const { token, logout } = useAuth();
  useEffect(() => {
    setExpanded(false);
  }, [pathname]);

  return (
    <nav className="navbar navbar-expand-lg navbar-light fixed-top navbar-blur border-bottom">
      <div className="container">
        <Link
          to="/"
          className="navbar-brand fw-bold d-flex align-items-center gap-2"
        >
          <i className="bi bi-globe-asia-australia"></i>
          <span>Travelly</span>
        </Link>
        <button
          className="navbar-toggler"
          type="button"
          onClick={() => setExpanded(!expanded)}
        >
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className={`collapse navbar-collapse ${expanded ? "show" : ""}`}>
          <ul className="navbar-nav ms-auto mb-2 mb-lg-0">
            <li className="nav-item">
              <NavLink to="/" end className="nav-link">
                Home
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="/tours" className="nav-link">
                Tours
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="/admin/add" className="nav-link">
                Add Tour
              </NavLink>
            </li>
          </ul>
          <div className="ms-lg-3 d-flex gap-2">
            {!token ? (
              <>
                <Link
                  to="/login"
                  className="btn btn-outline-primary btn-rounded"
                >
                  Login
                </Link>
                <Link to="/register" className="btn btn-primary btn-rounded">
                  Sign up
                </Link>
              </>
            ) : (
              <button
                onClick={logout}
                className="btn btn-outline-secondary btn-rounded"
              >
                Logout
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
