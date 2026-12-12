import React from "react";
import { NavLink, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar({ onOpenInquiry }) {
  const { user, logout } = useAuth();

  return (
    <>
      <header className="site-header">
        <div className="container header-inner">
          <Link to="/" className="brand" aria-label="Global Marquee Home">
            <span className="brand__circle" aria-hidden="true">
              G
            </span>
            <span className="brand__text">
              <strong>GLOBAL MARQUEE</strong>
              <small>CELEBRATE BEAUTIFULLY</small>
            </span>
          </Link>

          <nav className="main-nav" aria-label="Primary navigation">
            <NavLink to="/" end className={({ isActive }) => (isActive ? "is-active" : "")}>
              Home
            </NavLink>
            <a href="/#venues">Our Venues</a>
            <a href="/#pakistani-menu">Pakistani Menu</a>
            <NavLink to="/my-bookings" className={({ isActive }) => (isActive ? "is-active" : "")}>
              My Bookings
            </NavLink>
            <a href="/#contact">Contact</a>
          </nav>

          <div className="header-actions">
            {user ? (
              <div className="user-chip">
                <span>{user.name.split(" ")[0]}</span>
                <span className="user-chip__role">{user.role}</span>
                <button type="button" className="link-arrow" onClick={logout}>
                  Sign out
                </button>
              </div>
            ) : (
              <Link to="/auth" className="btn btn--ghost btn--sm">
                Sign In
              </Link>
            )}
            <button type="button" className="btn btn--primary btn--sm" onClick={() => onOpenInquiry()}>
              Plan Your Event
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
