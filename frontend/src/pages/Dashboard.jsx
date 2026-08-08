import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { LayoutDashboard, TrendingUp, Home, Calendar, IndianRupee } from "lucide-react";

export default function Dashboard({ currentUser }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await fetch("/api/dashboard");
        const json = await res.json();
        setData(json);
      } catch (err) {
        console.error("Error fetching dashboard:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: "60vh" }}>
        <div className="spinner-border text-danger" role="status"><span className="visually-hidden">Loading...</span></div>
      </div>
    );
  }

  const { hostListings = [], hostBookings = [], totalEarnings = 0 } = data || {};
  const paidBookings = hostBookings.filter(b => b.paymentStatus === "paid");
  const pendingBookings = hostBookings.filter(b => b.paymentStatus === "pending");

  return (
    <div className="container mt-4 px-md-5">
      <div className="d-flex align-items-center gap-2 mb-4">
        <LayoutDashboard size={28} className="text-danger" />
        <h2 className="fw-bold mb-0">Host Dashboard</h2>
      </div>
      <p className="text-muted mb-5">Welcome back, <strong>{currentUser?.username}</strong>! Here's your hosting overview.</p>

      {/* Stats Cards */}
      <div className="row g-4 mb-5">
        <div className="col-md-4">
          <div className="card border-0 shadow-sm rounded-4 p-4" style={{ background: "linear-gradient(135deg, #ff385c, #fe424d)", color: "white" }}>
            <div className="d-flex justify-content-between align-items-start">
              <div>
                <p className="mb-1 opacity-75 small fw-bold text-uppercase">Total Earnings</p>
                <h3 className="fw-bold mb-0">&#8377; {totalEarnings.toLocaleString("en-IN")}</h3>
              </div>
              <IndianRupee size={36} style={{ opacity: 0.5 }} />
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card border-0 shadow-sm rounded-4 p-4" style={{ background: "linear-gradient(135deg, #6366f1, #818cf8)", color: "white" }}>
            <div className="d-flex justify-content-between align-items-start">
              <div>
                <p className="mb-1 opacity-75 small fw-bold text-uppercase">Your Listings</p>
                <h3 className="fw-bold mb-0">{hostListings.length}</h3>
              </div>
              <Home size={36} style={{ opacity: 0.5 }} />
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card border-0 shadow-sm rounded-4 p-4" style={{ background: "linear-gradient(135deg, #059669, #10b981)", color: "white" }}>
            <div className="d-flex justify-content-between align-items-start">
              <div>
                <p className="mb-1 opacity-75 small fw-bold text-uppercase">Confirmed Bookings</p>
                <h3 className="fw-bold mb-0">{paidBookings.length}</h3>
              </div>
              <Calendar size={36} style={{ opacity: 0.5 }} />
            </div>
          </div>
        </div>
      </div>

      {/* Listings Section */}
      <div className="mb-5">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h4 className="fw-bold mb-0">Your Listings</h4>
          <Link to="/listings/new" className="btn btn-primary-custom px-4">+ Add New</Link>
        </div>
        {hostListings.length === 0 ? (
          <div className="text-center py-4 border rounded-4 text-muted">
            <Home size={40} className="mb-2 opacity-50" />
            <p>You haven't listed any properties yet.</p>
            <Link to="/listings/new" className="btn btn-primary-custom px-4 mt-2">Create your first listing</Link>
          </div>
        ) : (
          <div className="row g-3">
            {hostListings.map(listing => (
              <div key={listing._id} className="col-md-6 col-lg-4">
                <div className="card border-0 shadow-sm rounded-4 overflow-hidden h-100">
                  <img
                    src={listing.image?.url || "https://images.unsplash.com/photo-1501785888041-af3ef285b470?ixlib=rb-4.0.3"}
                    alt={listing.title}
                    style={{ height: "150px", objectFit: "cover", width: "100%" }}
                  />
                  <div className="card-body p-3">
                    <h6 className="fw-bold mb-1">{listing.title}</h6>
                    <p className="text-muted small mb-2">{listing.location}, {listing.country}</p>
                    <p className="fw-bold text-danger mb-3">&#8377; {listing.price?.toLocaleString("en-IN")} / night</p>
                    <div className="d-flex gap-2">
                      <Link to={`/listings/${listing._id}/edit`} className="btn btn-sm btn-outline-secondary flex-fill">Edit</Link>
                      <Link to={`/listings/${listing._id}`} className="btn btn-sm btn-primary-custom flex-fill">View</Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bookings Table */}
      <div>
        <h4 className="fw-bold mb-3">
          <Calendar size={22} className="me-2 text-danger" />
          Recent Bookings
        </h4>
        {hostBookings.length === 0 ? (
          <div className="text-center py-4 border rounded-4 text-muted">
            <Calendar size={40} className="mb-2 opacity-50" />
            <p>No bookings received yet.</p>
          </div>
        ) : (
          <div className="table-responsive rounded-4 shadow-sm">
            <table className="table table-hover mb-0 align-middle">
              <thead className="table-light">
                <tr>
                  <th>Listing</th>
                  <th>Guest</th>
                  <th>Check-in</th>
                  <th>Check-out</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {hostBookings.map(booking => (
                  <tr key={booking._id}>
                    <td className="fw-bold">{booking.listing?.title || "—"}</td>
                    <td>@{booking.user?.username || "—"}</td>
                    <td>{new Date(booking.startDate).toLocaleDateString("en-IN")}</td>
                    <td>{new Date(booking.endDate).toLocaleDateString("en-IN")}</td>
                    <td className="fw-bold">&#8377; {booking.totalPrice?.toLocaleString("en-IN")}</td>
                    <td>
                      <span className={`badge rounded-pill ${
                        booking.paymentStatus === "paid" ? "bg-success" :
                        booking.paymentStatus === "pending" ? "bg-warning text-dark" :
                        "bg-danger"
                      }`}>
                        {booking.paymentStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
