import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";

export default function ListingEdit() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    price: "",
    location: "",
    country: ""
  });
  const [imageFile, setImageFile] = useState(null);
  const [originalImageUrl, setOriginalImageUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchListing = async () => {
      try {
        const response = await fetch(`/api/listings/${id}`);
        if (!response.ok) {
          throw new Error("Failed to load listing details");
        }
        const data = await response.json();
        setFormData({
          title: data.title || "",
          description: data.description || "",
          price: data.price || "",
          location: data.location || "",
          country: data.country || ""
        });
        if (data.image && data.image.url) {
          setOriginalImageUrl(data.image.url.replace("/upload", "/upload/w_250"));
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchListing();
  }, [id]);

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
    setSubmitLoading(true);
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
      const response = await fetch(`/api/listings/${id}?_method=PUT`, {
        method: "POST", // Standard express method-override expects POST with ?_method=PUT
        body: data
      });
      const resData = await response.json();
      if (!response.ok) {
        throw new Error(resData.error || "Failed to update listing");
      }
      navigate(`/listings/${id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: "60vh" }}>
        <div className="spinner-border text-danger" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="container mt-4 px-md-5">
      <div className="row justify-content-center">
        <div className="col-lg-6 col-md-8">
          <div className="card p-4 shadow-sm border border-light rounded-4 bg-white">
            <h2 className="fw-bold mb-4 text-center">Edit Listing</h2>
            
            {error && <div className="alert alert-danger">{error}</div>}

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label htmlFor="title" className="form-label fw-bold">Title</label>
                <input
                  type="text"
                  name="title"
                  id="title"
                  className="form-control"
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
                  value={formData.description}
                  onChange={handleChange}
                  required
                ></textarea>
              </div>

              <div className="mb-3">
                <p className="fw-bold mb-2">Original Listing Image</p>
                {originalImageUrl && (
                  <img
                    src={originalImageUrl}
                    alt="Current listing"
                    className="img-thumbnail mb-2"
                    style={{ maxHeight: "150px" }}
                  />
                )}
                <label htmlFor="image" className="form-label d-block fw-bold">Upload New Image</label>
                <input
                  type="file"
                  id="image"
                  className="form-control"
                  onChange={handleFileChange}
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
                  disabled={submitLoading}
                >
                  {submitLoading ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
