import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function ListingNew() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    price: "",
    location: "",
    country: ""
  });
  const [imageFile, setImageFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleFileChange = (e) => {
    setImageFile(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const data = new FormData();
    data.append("listing[title]", formData.title);
    data.append("listing[description]", formData.description);
    data.append("listing[price]", formData.price);
    data.append("listing[location]", formData.location);
    data.append("listing[country]", formData.country);
    if (imageFile) {
      data.append("listing[image]", imageFile);
    }

    try {
      const response = await fetch("/api/listings", {
        method: "POST",
        body: data
      });
      const resData = await response.json();
      if (!response.ok) {
        throw new Error(resData.error || "Failed to create listing");
      }
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-4 px-md-5">
      <div className="row justify-content-center">
        <div className="col-lg-6 col-md-8">
          <div className="card p-4 shadow-sm border border-light rounded-4 bg-white">
            <h2 className="fw-bold mb-4 text-center">Create a New Listing</h2>
            
            {error && <div className="alert alert-danger">{error}</div>}

            <form onSubmit={handleSubmit} className="needs-validation">
              <div className="mb-3">
                <label htmlFor="title" className="form-label fw-bold">Title</label>
                <input
                  type="text"
                  name="title"
                  id="title"
                  className="form-control"
                  placeholder="Enter a catchy title"
                  value={formData.title}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="mb-3">
                <label htmlFor="description" className="form-label fw-bold">Description</label>
                <textarea
                  name="description"
                  id="description"
                  className="form-control"
                  rows="4"
                  placeholder="Describe your beautiful home"
                  value={formData.description}
                  onChange={handleChange}
                  required
                ></textarea>
              </div>

              <div className="mb-3">
                <label htmlFor="image" className="form-label fw-bold">Upload Image</label>
                <input
                  type="file"
                  id="image"
                  className="form-control"
                  onChange={handleFileChange}
                  required
                />
              </div>

              <div className="row">
                <div className="col-md-6 mb-3">
                  <label htmlFor="price" className="form-label fw-bold">Price per Night (&#8377;)</label>
                  <input
                    type="number"
                    name="price"
                    id="price"
                    className="form-control"
                    placeholder="e.g. 1200"
                    value={formData.price}
                    onChange={handleChange}
                    min="0"
                    required
                  />
                </div>
                <div className="col-md-6 mb-3">
                  <label htmlFor="country" className="form-label fw-bold">Country</label>
                  <input
                    type="text"
                    name="country"
                    id="country"
                    className="form-control"
                    placeholder="India"
                    value={formData.country}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="mb-4">
                <label htmlFor="location" className="form-label fw-bold">Location / City</label>
                <input
                  type="text"
                  name="location"
                  id="location"
                  className="form-control"
                  placeholder="Goa"
                  value={formData.location}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="d-flex gap-3 justify-content-end">
                <button
                  type="button"
                  onClick={() => navigate(-1)}
                  className="btn btn-outline-dark-custom"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary-custom"
                  disabled={loading}
                >
                  {loading ? "Creating..." : "Create Listing"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
