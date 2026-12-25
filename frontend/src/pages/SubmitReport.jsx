
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import "./Dashboard.css";

function SubmitReport() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "Pothole",
    address: ""
  });

  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [message, setMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  // Clean up preview URL when image changes or component unmounts
  useEffect(() => {
    return () => {
      if (preview) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleImageChange = (e) => {
    const selectedImage = e.target.files[0];

    setMessage("");
    setIsSuccess(false);

    if (!selectedImage) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp"
    ];

    if (!allowedTypes.includes(selectedImage.type)) {
      setMessage("Please select a JPG, PNG or WEBP image.");
      e.target.value = "";
      return;
    }

    if (selectedImage.size > 5 * 1024 * 1024) {
      setMessage("Image size must be less than 5 MB.");
      e.target.value = "";
      return;
    }

    setImage(selectedImage);
    setPreview(URL.createObjectURL(selectedImage));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    setLoading(true);
    setMessage("");
    setIsSuccess(false);

    try {
      const data = new FormData();

      data.append("title", formData.title);
      data.append("description", formData.description);
      data.append("category", formData.category);
      data.append("address", formData.address);

      if (image) {
        data.append("image", image);
      }

      const response = await axios.post(
        "http://localhost:5000/api/reports",
        data,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setMessage(
        response.data.message || "Report submitted successfully!"
      );
      setIsSuccess(true);

      setFormData({
        title: "",
        description: "",
        category: "Pothole",
        address: ""
      });

      setImage(null);
      setPreview("");
      
      const fileInput = document.getElementById("report-image");
      if (fileInput) fileInput.value = "";

    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        "Unable to submit report. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-container">
      <aside className="sidebar">
        <h2>🏙 CivicInfra AI</h2>
        <nav>
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/my-reports">My Reports</Link>
          <Link to="/submit-report" className="active">
            Submit Report
          </Link>
        </nav>
      </aside>

      <main className="dashboard-main">
        <h1>Submit Infrastructure Report</h1>
        <p>Report public infrastructure problems in your area.</p>

        {message && (
          <p
            style={{
              color: isSuccess ? "#16a34a" : "#ef4444",
              margin: "15px 0",
              fontWeight: "bold"
            }}
          >
            {message}
          </p>
        )}

        <form onSubmit={handleSubmit}>
          <label>Report Title</label>
          <input
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="Enter issue title"
            required
          />

          <label>Description</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Describe the issue"
            required
          />

          <label>Category</label>
          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
          >
            <option value="Pothole">Pothole</option>
            <option value="Drainage">Drainage</option>
            <option value="Garbage">Garbage</option>
            <option value="Streetlight">Streetlight</option>
            <option value="Water Pipeline">Water Pipeline</option>
            <option value="Other">Other</option>
          </select>

          <label>Location</label>
          <input
            name="address"
            value={formData.address}
            onChange={handleChange}
            placeholder="Enter issue location"
            required
          />

          <label>Upload Infrastructure Image</label>
          <input
            id="report-image"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleImageChange}
          />

          {preview && (
            <div style={{ marginTop: "15px" }}>
              <p>Image Preview:</p>
              <img
                src={preview}
                alt="Selected infrastructure"
                style={{
                  width: "250px",
                  maxWidth: "100%",
                  height: "180px",
                  objectFit: "cover",
                  borderRadius: "10px"
                }}
              />
            </div>
          )}

          <button type="submit" disabled={loading}>
            {loading ? "Submitting..." : "Submit Report"}
          </button>
        </form>
      </main>
    </div>
  );
}

export default SubmitReport;
