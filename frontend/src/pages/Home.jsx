import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import ListingCard from "../components/ListingCard";
import { Flame, Bed, Landmark, Mountain, Castle, Waves, Tent, Tractor, Snowflake, Box } from "lucide-react";

const CATEGORIES = [
  { name: "Trending", icon: Flame },
  { name: "Rooms", icon: Bed },
  { name: "Iconic Cities", icon: Landmark },
  { name: "Mountains", icon: Mountain },
  { name: "Castles", icon: Castle },
  { name: "Amazing Pools", icon: Waves },
  { name: "Camping", icon: Tent },
  { name: "Farms", icon: Tractor },
  { name: "Arctic", icon: Snowflake },
  { name: "Domes", icon: Box }
];

export default function Home({ currentUser, onToggleSave }) {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isTaxToggled, setIsTaxToggled] = useState(false);
  const [activeCategory, setActiveCategory] = useState("Trending");
  const location = useLocation();
  const navigate = useNavigate();

  const fetchListings = async () => {
    try {
      setLoading(true);
      const searchParams = new URLSearchParams(location.search);
      const q = searchParams.get("q") || "";
      const category = searchParams.get("category") || "";

      let url = "/api/listings";
      if (q || category) {
        url += `?q=${encodeURIComponent(q)}&category=${encodeURIComponent(category)}`;
      }

      const response = await fetch(url);
      const data = await response.json();
      setListings(data);
      
      if (category) {
        setActiveCategory(category);
      } else {
        setActiveCategory("Trending");
      }
    } catch (err) {
      console.error("Error fetching listings:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchListings();
  }, [location.search]);

  const handleCategoryClick = (categoryName) => {
    setActiveCategory(categoryName);
    if (categoryName === "Trending") {
      navigate("/");
    } else {
      navigate(`/?category=${encodeURIComponent(categoryName)}`);
    }
  };

  return (
    <div className="container mt-3">
      {/* Filters & Tax Toggle Section */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 border-bottom pb-3 mb-4">
        <div id="filters" className="d-flex gap-2">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            return (
              <div
                key={cat.name}
                className={`filter ${activeCategory === cat.name ? "active" : ""}`}
                onClick={() => handleCategoryClick(cat.name)}
              >
                <div><Icon size={22} /></div>
                <p>{cat.name}</p>
              </div>
            );
          })}
        </div>

        <div className="tax-toggle ms-auto">
          <div className="form-check form-switch form-check-reverse">
            <input
              className="form-check-input"
              type="checkbox"
              role="switch"
              id="flexSwitchCheckDefault"
              checked={isTaxToggled}
              onChange={() => setIsTaxToggled(!isTaxToggled)}
              style={{ cursor: "pointer" }}
            />
            <label className="form-check-label fw-bold" htmlFor="flexSwitchCheckDefault">
              Display total after taxes
            </label>
          </div>
        </div>
      </div>

      {/* Listings Grid */}
      {loading ? (
        <div className="d-flex justify-content-center my-5">
          <div className="spinner-border text-danger" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      ) : listings.length > 0 ? (
        <div className="row row-cols-lg-3 row-cols-md-2 row-cols-sm-1 g-4">
          {listings.map((listing) => (
            <ListingCard
              key={listing._id}
              listing={listing}
              currentUser={currentUser}
              isTaxToggled={isTaxToggled}
              onToggleSave={onToggleSave}
            />
          ))}
        </div>
      ) : (
        <div className="text-center my-5 py-5">
          <h4 className="text-muted">No listings found matching your search.</h4>
          <button className="btn btn-primary-custom mt-3" onClick={() => navigate("/")}>
            Clear Filters
          </button>
        </div>
      )}
    </div>
  );
}
