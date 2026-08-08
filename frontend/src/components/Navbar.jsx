import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Compass, Search, LogOut, User, Heart, LayoutDashboard, PlusCircle } from "lucide-react";

export default function Navbar({ currentUser, onLogout }) {
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/?q=${encodeURIComponent(searchQuery)}`);
    } else {
      navigate("/");
    }
  };

  return (
    <nav className="navbar navbar-expand-md bg-body-tertiary">
      <div className="container-fluid px-md-5">
        <Link className="navbar-brand d-flex align-items-center gap-2" to="/">
          <Compass className="fa-compass" />
          <span className="fw-bold fs-4 text-danger d-none d-sm-inline">Wanderlust</span>
        </Link>
        
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
          aria-controls="navbarNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarNav">
          <form className="d-flex mx-auto col-md-5 mt-2 mt-md-0" role="search" onSubmit={handleSearchSubmit}>
            <div className="input-group">
              <input
                className="form-control search-inp border-end-0"
                type="search"
                placeholder="Search destinations"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search"
              />
              <button className="btn btn-search border-start-0" type="submit">
                <Search size={18} />
              </button>
            </div>
          </form>

          <div className="navbar-nav ms-auto align-items-md-center gap-2 mt-2 mt-md-0">
            <Link className="nav-link d-flex align-items-center gap-1" to="/listings/new">
              <PlusCircle size={18} />
              <span>Airbnb your home</span>
            </Link>
            
            {currentUser ? (
              <>
                <Link className="nav-link d-flex align-items-center gap-1" to="/dashboard">
                  <LayoutDashboard size={18} />
                  <span>Dashboard</span>
                </Link>
                <Link className="nav-link d-flex align-items-center gap-1" to="/saved">
                  <Heart size={18} />
                  <span>Wishlist</span>
                </Link>
                <div className="nav-item dropdown">
                  <a
                    className="nav-link dropdown-toggle d-flex align-items-center gap-2"
                    href="#"
                    role="button"
                    data-bs-toggle="dropdown"
                    aria-expanded="false"
                  >
                    <div className="bg-secondary text-white rounded-circle d-flex align-items-center justify-content-center" style={{ width: "32px", height: "32px" }}>
                      <User size={16} />
                    </div>
                    <span className="fw-bold">{currentUser.username}</span>
                  </a>
                  <ul className="dropdown-menu dropdown-menu-end shadow border-0 mt-2">
                    <li>
                      <button className="dropdown-item d-flex align-items-center gap-2 text-danger" onClick={onLogout}>
                        <LogOut size={16} />
                        <span>Log Out</span>
                      </button>
                    </li>
                  </ul>
                </div>
              </>
            ) : (
              <>
                <Link className="nav-link fw-bold" to="/signup">Sign Up</Link>
                <Link className="nav-link fw-bold" to="/login">Log In</Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
