import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Heart } from "lucide-react";

export default function ListingCard({ listing, currentUser, isTaxToggled, onToggleSave }) {
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    if (currentUser && currentUser.savedListings) {
      setIsSaved(currentUser.savedListings.includes(listing._id));
    } else {
      setIsSaved(false);
    }
  }, [currentUser, listing._id]);

  const handleHeartClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!currentUser) {
      alert("You must be logged in to save listings!");
      return;
    }

    try {
      const response = await fetch(`/api/saved/${listing._id}`, {
        method: "POST"
      });
      const data = await response.json();
      if (data.success) {
        setIsSaved(!isSaved);
        if (onToggleSave) onToggleSave(listing._id);
      }
    } catch (err) {
      console.error("Error saving listing", err);
    }
  };

  const displayPrice = isTaxToggled ? Math.round((listing.price || 0) * 1.18) : (listing.price || 0);

  return (
    <div className="card col listing-card position-relative">
      {currentUser && (
        <Heart
          className={`heart-icon`}
          onClick={handleHeartClick}
          style={{
            fill: isSaved ? "#ff385c" : "rgba(0, 0, 0, 0.4)",
            stroke: isSaved ? "#ff385c" : "white",
            strokeWidth: "2"
          }}
        />
      )}
      <Link to={`/listings/${listing._id}`} className="listing-link">
        <div className="card-img-wrapper">
          <img
            src={listing.image?.url || "https://images.unsplash.com/photo-1501785888041-af3ef285b470?ixlib=rb-4.0.3"}
            className="card-img-top"
            alt={listing.title}
            style={{ height: "20rem" }}
          />
          <div className="card-img-overlay"></div>
        </div>
        <div className="card-body">
          <p className="card-text mb-0">
            <strong>{listing.title}</strong>
          </p>
          <p className="card-text text-muted mb-0">
            &#8377; {displayPrice.toLocaleString("en-IN")} /night
            {isTaxToggled && <span className="tax-info d-inline">&nbsp; &nbsp; (includes 18% GST)</span>}
          </p>
        </div>
      </Link>
    </div>
  );
}
