import React, { useEffect, useState, useRef } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import L from "leaflet";
import { MapPin, Calendar, Star, Trash2 } from "lucide-react";

export default function ListingShow({ currentUser }) {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  
  // Booking Form State
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState("");

  // Review Form State
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewError, setReviewError] = useState("");

  const mapContainerRef = useRef(null);

  // Fetch listing details
  const fetchListingDetails = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/listings/${id}`);
      if (!res.ok) {
        throw new Error("Listing you requested does not exist!");
      }
      const data = await res.json();
      setListing(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchListingDetails();
  }, [id]);

  // Handle Leaflet Map Initialization
  useEffect(() => {
    if (listing && listing.geometry && Array.isArray(listing.geometry.coordinates) && listing.geometry.coordinates.length >= 2) {
      const [lng, lat] = listing.geometry.coordinates;
      
      // Clean up previous map instance if any
      const container = document.getElementById("map");
      if (container) {
        container._leaflet_id = null;
      }

      const map = L.map("map").setView([lat, lng], 12);
      
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      }).addTo(map);

      // Fix marker icon issue in production/Vite
      const DefaultIcon = L.icon({
        iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
        iconSize: [25, 41],
        iconAnchor: [12, 41]
      });
      L.Marker.prototype.options.icon = DefaultIcon;

      L.marker([lat, lng])
        .addTo(map)
        .bindPopup(`<b>${listing.title}</b><br/>Exact location details shared after booking.`)
        .openPopup();

      return () => {
        map.remove();
      };
    }
  }, [listing]);

  // Handle Booking
  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    if (!currentUser) {
      navigate("/login");
      return;
    }

    setBookingError("");
    setBookingLoading(true);

    try {
      const response = await fetch(`/api/listings/${id}/bookings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ startDate, endDate })
      });
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || "Failed to book");
      }

      // Stripe Session Redirect URL
      if (data.url) {
        window.location.href = data.url;
      }
    } catch (err) {
      setBookingError(err.message);
    } finally {
      setBookingLoading(false);
    }
  };

  // Handle Review
  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;

    setReviewError("");
    setReviewLoading(true);

    try {
      const response = await fetch(`/api/listings/${id}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ review: { rating, comment } })
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to create review");
      }

      // Add new review to listing state
      setListing(prev => ({
        ...prev,
        reviews: [...prev.reviews, data.review]
      }));
      setComment("");
      setRating(5);
    } catch (err) {
      setReviewError(err.message);
    } finally {
      setReviewLoading(false);
    }
  };

  // Handle Review Delete
  const handleReviewDelete = async (reviewId) => {
    try {
      const response = await fetch(`/api/listings/${id}/reviews/${reviewId}`, {
        method: "DELETE"
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to delete review");
      }

      setListing(prev => ({
        ...prev,
        reviews: prev.reviews.filter(r => r._id !== reviewId)
      }));
    } catch (err) {
      alert(err.message);
    }
  };

  // Handle Listing Delete
  const handleListingDelete = async () => {
    if (window.confirm("Are you sure you want to delete this listing?")) {
      try {
        const response = await fetch(`/api/listings/${id}`, { method: "DELETE" });
        if (response.ok) {
          navigate("/");
        }
      } catch (err) {
        alert("Failed to delete listing.");
      }
    }
  };

  // Calculate pricing summary
  const getNights = () => {
    if (!startDate || !endDate) return 0;
    const s = new Date(startDate);
    const e = new Date(endDate);
    if (s >= e) return 0;
    return Math.ceil((e - s) / (1000 * 60 * 60 * 24));
  };
  
  const nights = getNights();
  const totalPrice = listing ? nights * (listing.price || 0) : 0;

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: "60vh" }}>
        <div className="spinner-border text-danger" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (error || !listing) {
    return (
      <div className="container mt-5 text-center">
        <h3 className="text-danger">{error || "Listing not found."}</h3>
        <Link className="btn btn-outline-dark-custom mt-3" to="/">Back to Home</Link>
      </div>
    );
  }

  const isOwner = currentUser && currentUser._id === listing.owner?._id;

  return (
    <div className="container mt-4 px-md-5">
      <div className="row">
        <div className="col-12 mb-3">
          <h2 className="fw-bold">{listing.title}</h2>
          <p className="text-muted d-flex align-items-center gap-1">
            <MapPin size={16} />
            <span>{listing.location}, {listing.country}</span>
          </p>
        </div>

        {/* Listing Main Image */}
        <div className="col-md-8 mb-4">
          <img
            src={listing.image?.url || "https://images.unsplash.com/photo-1501785888041-af3ef285b470?ixlib=rb-4.0.3"}
            className="w-100 show-img"
            alt={listing.title}
          />
          <div className="mt-4">
            <h4>Hosted by <span className="text-danger fw-bold">{listing.owner?.username || "Unknown Host"}</span></h4>
            <hr />
            <h5 className="fw-bold mt-3">Description</h5>
            <p className="fs-5 text-secondary" style={{ lineHeight: "1.6" }}>{listing.description}</p>
            <hr />
          </div>

          {/* Edit/Delete Buttons for Owner */}
          {isOwner && (
            <div className="d-flex gap-3 mb-4">
              <Link to={`/listings/${listing._id}/edit`} className="btn btn-primary-custom px-4">Edit Listing</Link>
              <button onClick={handleListingDelete} className="btn btn-outline-dark-custom px-4">Delete Listing</button>
            </div>
          )}
        </div>

        {/* Reservation Sidebar Widget */}
        <div className="col-md-4 mb-4">
          <div className="card booking-card sticky-top" style={{ top: "6.5rem", zIndex: 10 }}>
            <h3 className="fw-bold mb-4">
              &#8377; {(listing.price || 0).toLocaleString("en-IN")} <span className="fs-6 text-muted font-normal">/ night</span>
            </h3>
            
            {bookingError && <div className="alert alert-danger p-2">{bookingError}</div>}

            <form onSubmit={handleBookingSubmit}>
              <div className="mb-3">
                <label className="form-label fw-bold d-flex align-items-center gap-1">
                  <Calendar size={16} />
                  <span>Check-in</span>
                </label>
                <input
                  type="date"
                  className="form-control p-2"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  min={new Date().toISOString().split("T")[0]}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label fw-bold d-flex align-items-center gap-1">
                  <Calendar size={16} />
                  <span>Check-out</span>
                </label>
                <input
                  type="date"
                  className="form-control p-2"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  min={startDate || new Date().toISOString().split("T")[0]}
                  required
                />
              </div>

              {nights > 0 && (
                <div className="p-3 bg-light rounded-3 mb-3">
                  <div className="d-flex justify-content-between mb-2">
                    <span>&#8377; {(listing.price || 0).toLocaleString("en-IN")} x {nights} nights</span>
                    <span>&#8377; {totalPrice.toLocaleString("en-IN")}</span>
                  </div>
                  <div className="d-flex justify-content-between mb-2">
                    <span>Service Tax (18% GST)</span>
                    <span>&#8377; {Math.round(totalPrice * 0.18).toLocaleString("en-IN")}</span>
                  </div>
                  <hr />
                  <div className="d-flex justify-content-between fw-bold fs-5">
                    <span>Total</span>
                    <span className="text-danger">&#8377; {Math.round(totalPrice * 1.18).toLocaleString("en-IN")}</span>
                  </div>
                </div>
              )}

              {currentUser ? (
                <button
                  type="submit"
                  className="btn btn-primary-custom w-100 p-3 fs-5"
                  disabled={bookingLoading}
                >
                  {bookingLoading ? "Processing..." : "Reserve Now"}
                </button>
              ) : (
                <Link to="/login" className="btn btn-outline-dark-custom w-100 p-3 fs-5 text-center">
                  Log in to Reserve
                </Link>
              )}
            </form>
          </div>
        </div>

        {/* Map Section */}
        {listing.geometry && Array.isArray(listing.geometry.coordinates) && listing.geometry.coordinates.length >= 2 && (
          <div className="col-12 col-md-8 mb-5">
            <h4 className="fw-bold mb-3">Where you'll be</h4>
            <div id="map" style={{ height: "350px", width: "100%", zIndex: 1 }}></div>
            <hr className="mt-5" />
          </div>
        )}

        {/* Reviews Section */}
        <div className="col-12 col-md-8 mb-5">
          <h4 className="fw-bold mb-4">Reviews ({listing.reviews?.length || 0})</h4>
          
          {/* Add Review Form */}
          {currentUser ? (
            <div className="card p-4 border border-light shadow-sm rounded-4 mb-5">
              <h5 className="fw-bold mb-3">Leave a Review</h5>
              {reviewError && <div className="alert alert-danger">{reviewError}</div>}
              <form onSubmit={handleReviewSubmit}>
                <div className="mb-3">
                  <label className="form-label fw-bold">Rating</label>
                  <div className="d-flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        size={28}
                        style={{ cursor: "pointer", fill: rating >= star ? "#ffc107" : "none", stroke: rating >= star ? "#ffc107" : "#6c757d" }}
                        onClick={() => setRating(star)}
                      />
                    ))}
                  </div>
                </div>
                <div className="mb-3">
                  <label htmlFor="comment" className="form-label fw-bold">Comments</label>
                  <textarea
                    id="comment"
                    className="form-control"
                    rows="4"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Tell us about your experience..."
                    required
                  ></textarea>
                </div>
                <button type="submit" className="btn btn-primary-custom px-4" disabled={reviewLoading}>
                  {reviewLoading ? "Submitting..." : "Submit Review"}
                </button>
              </form>
            </div>
          ) : (
            <div className="alert alert-light p-3 border rounded-3 mb-5">
              Please <Link className="text-danger fw-bold" to="/login">login</Link> to leave a review.
            </div>
          )}

          {/* List of Reviews */}
          <div className="row g-3">
            {listing.reviews && listing.reviews.length > 0 ? (
              listing.reviews.map((rev) => (
                <div className="col-md-6" key={rev._id}>
                  <div className="card p-3 shadow-sm border border-light rounded-3 h-100 d-flex flex-column justify-content-between">
                    <div>
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <span className="fw-bold">@{rev.author?.username || "Anonymous"}</span>
                        <div className="d-flex align-items-center text-warning gap-1">
                          <Star size={16} style={{ fill: "#ffc107", stroke: "#ffc107" }} />
                          <span>{rev.rating}</span>
                        </div>
                      </div>
                      <p className="text-secondary">{rev.comment}</p>
                    </div>

                    {currentUser && currentUser._id === rev.author?._id && (
                      <div className="text-end mt-2">
                        <button
                          className="btn btn-sm btn-outline-danger border-0 d-inline-flex align-items-center gap-1"
                          onClick={() => handleReviewDelete(rev._id)}
                        >
                          <Trash2 size={14} />
                          <span>Delete</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <p className="text-muted">No reviews yet. Be the first to leave a review!</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
