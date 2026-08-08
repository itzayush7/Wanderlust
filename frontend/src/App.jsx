import React, { useState, useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import ListingShow from "./pages/ListingShow";
import ListingNew from "./pages/ListingNew";
import ListingEdit from "./pages/ListingEdit";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Saved from "./pages/Saved";
import Dashboard from "./pages/Dashboard";
import "./index.css";

function App() {
  const [currentUser, setCurrentUser] = useState(undefined); // undefined = loading

  // On mount, fetch the current session user from backend
  useEffect(() => {
    const fetchCurrentUser = async () => {
      try {
        const res = await fetch("/api/current-user");
        const data = await res.json();
        setCurrentUser(data.user || null);
      } catch (err) {
        setCurrentUser(null);
      }
    };
    fetchCurrentUser();
  }, []);

  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/logout");
      setCurrentUser(null);
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  const handleToggleSave = (listingId) => {
    if (!currentUser) return;
    setCurrentUser(prev => {
      const saved = prev.savedListings || [];
      const isAlreadySaved = saved.includes(listingId);
      return {
        ...prev,
        savedListings: isAlreadySaved
          ? saved.filter(id => id !== listingId)
          : [...saved, listingId]
      };
    });
  };

  // While fetching session, show a minimal loading spinner
  if (currentUser === undefined) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: "100vh" }}>
        <div className="spinner-border text-danger" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <>
      <Navbar currentUser={currentUser} onLogout={handleLogout} />
      <div className="main-content">
        <Routes>
          <Route path="/" element={<Home currentUser={currentUser} onToggleSave={handleToggleSave} />} />
          <Route path="/listings/new" element={currentUser ? <ListingNew /> : <Navigate to="/login" />} />
          <Route path="/listings/:id/edit" element={currentUser ? <ListingEdit /> : <Navigate to="/login" />} />
          <Route path="/listings/:id" element={<ListingShow currentUser={currentUser} />} />
          <Route path="/login" element={currentUser ? <Navigate to="/" /> : <Login onLoginSuccess={handleLoginSuccess} />} />
          <Route path="/signup" element={currentUser ? <Navigate to="/" /> : <Signup onLoginSuccess={handleLoginSuccess} />} />
          <Route path="/saved" element={currentUser ? <Saved currentUser={currentUser} /> : <Navigate to="/login" />} />
          <Route path="/dashboard" element={currentUser ? <Dashboard currentUser={currentUser} /> : <Navigate to="/login" />} />
          <Route path="*" element={
            <div className="container mt-5 text-center">
              <h1 className="display-1 fw-bold text-danger">404</h1>
              <h4>Page Not Found</h4>
              <a href="/" className="btn btn-primary-custom mt-3 px-4">Go Home</a>
            </div>
          } />
        </Routes>
      </div>
      <Footer />
    </>
  );
}

export default App;
