import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

export default function Login({ onLoginSuccess }) {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: "",
    password: ""
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(formData)
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Login failed");
      }
      if (data.success && data.user) {
        onLoginSuccess(data.user);
        navigate("/");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-5 px-md-5">
      <div className="row justify-content-center">
        <div className="col-lg-4 col-md-6">
          <div className="card p-4 shadow-sm border border-light rounded-4 bg-white">
            <h2 className="fw-bold mb-4 text-center">Log In</h2>
            
            {error && <div className="alert alert-danger">{error}</div>}

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label htmlFor="username" className="form-label fw-bold">Username</label>
                <input
                  type="text"
                  name="username"
                  id="username"
                  className="form-control p-2"
                  placeholder="Enter your username"
                  value={formData.username}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="mb-4">
                <label htmlFor="password" className="form-label fw-bold">Password</label>
                <input
                  type="password"
                  name="password"
                  id="password"
                  className="form-control p-2"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary-custom w-100 p-2 mb-3"
                disabled={loading}
              >
                {loading ? "Logging in..." : "Log In"}
              </button>

              <div className="text-center">
                <span className="text-muted">New to Wanderlust? </span>
                <Link to="/signup" className="text-danger fw-bold text-decoration-none">Sign up now</Link>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
