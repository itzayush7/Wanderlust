import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Heart, MapPin } from "lucide-react";

export default function Saved({ currentUser }) {
  const [savedListings, setSavedListings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSaved = async () => {
      try {
        const response = await fetch("/api/saved");
        const data = await response.json();
        setSavedListings(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Error fetching saved listings:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchSaved();
  }, []);

  const handleRemove = async (listingId) => {
    try {
      await fetch(`/api/saved/${listingId}`, { method: "POST" });
      setSavedListings(prev => prev.filter(l => l._id !== listingId));
    } catch (err) {
      console.error("Error removing saved listing:", err);
    }
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: "60vh" }}>
        <div className="spinner-border text-danger" role="status"><span className="visually-hidden">Loading...</span></div>
      </div>
    );
  }

  return (
    <div className="container mt-4 px-md-5">
      <div className="d-flex align-items-center gap-2 mb-4">
        <Heart size={28} style={{ fill: "#ff385c", stroke: "#ff385c" }} />
        <h2 className="fw-bold mb-0">Your Wishlist</h2>
      </div>

      {savedListings.length === 0 ? (
        <div className="text-center py-5">
          <Heart size={60} className="text-muted mb-3" />
          <h4 className="text-muted">Your wishlist is empty</h4>
          <p className="text-muted mb-4">Start adding your favourite places to stay!</p>
          <Link to="/" className="btn btn-primary-custom px-4">Explore Listings</Link>
        </div>
      ) : (
        <div className="row row-cols-lg-3 row-cols-md-2 row-cols-1 g-4">
          {savedListings.map(listing => (
            <div key={listing._id} className="col">
              <div className="card listing-card h-100 border-0 shadow-sm rounded-4" style={{ overflow: "hidden" }}>
                <div className="card-img-wrapper" style={{ height: "200px", overflow: "hidden", position: "relative" }}>
                  <img
                    src={listing.image?.url || "https://images.unsplash.com/photo-1501785888041-af3ef285b470?ixlib=rb-4.0.3"}
                    alt={listing.title}
                    className="card-img-top"
                    style={{ height: "100%", objectFit: "cover", transition: "transform 0.3s ease" }}
                  />
                  <button
                    onClick={() => handleRemove(listing._id)}
                    style={{ position: "absolute", top: "0.75rem", right: "0.75rem", background: "white", border: "none", borderRadius: "50%", width: "36px", height: "36px", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", boxShadow: "0 2px 8px rgba(0,0,0,0.15)" }}
                    title="Remove from wishlist"
                  >
                    <Heart size={18} style={{ fill: "#ff385c", stroke: "#ff385c" }} />
                  </button>
                </div>
                <div className="card-body p-3">
                  <Link to={`/listings/${listing._id}`} className="listing-link">
                    <h6 className="fw-bold mb-1">{listing.title}</h6>
                    <p className="text-muted small mb-1 d-flex align-items-center gap-1">
                      <MapPin size={13} />
                      {listing.location}, {listing.country}
                    </p>
                    <p className="mb-0">
                      <span className="fw-bold text-dark">&#8377; {listing.price?.toLocaleString("en-IN")}</span>
                      <span className="text-muted"> / night</span>
                    </p>
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
