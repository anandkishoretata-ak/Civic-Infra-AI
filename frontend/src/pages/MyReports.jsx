
import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import {
  FaMapMarkerAlt,
  FaCalendarAlt,
  FaClipboardList
} from "react-icons/fa";
import "./Dashboard.css";
import "./MyReports.css";

function MyReports() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchMyReports = async () => {
      if (!token) {
        navigate("/login");
        return;
      }

      try {
        const response = await axios.get(
          "http://localhost:5000/api/reports/my-reports",
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        setReports(response.data.reports || []);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load reports."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchMyReports();
  }, [token, navigate]);

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  };

  return (
    <div className="dashboard-container">
      <aside className="sidebar">
        <h2>🏙 CivicInfra AI</h2>

        <nav>
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/my-reports" className="active">
            My Reports
          </Link>
          <Link to="/submit-report">Submit Report</Link>
        </nav>
      </aside>

      <main className="dashboard-main">
        <div className="reports-heading">
          <div>
            <h1>My Reports</h1>
            <p>Track the infrastructure issues you have reported.</p>
          </div>

          <Link to="/submit-report" className="new-report-btn">
            + New Report
          </Link>
        </div>

        <div className="reports-count">
          <FaClipboardList />
          <span>Total Reports: {reports.length}</span>
        </div>

        {loading && <p>Loading reports...</p>}

        {error && (
          <p className="dashboard-error">{error}</p>
        )}

        {!loading && !error && reports.length === 0 && (
          <div className="empty-reports">
            <h3>No Reports Yet</h3>
            <p>You haven't submitted any infrastructure reports.</p>
            <Link to="/submit-report">Submit Your First Report</Link>
          </div>
        )}

        {!loading && !error && (
          <div className="reports-grid">
            {reports.map((report) => (
              <article className="modern-report-card" key={report._id}>

                {report.imageUrl ? (
                  <img
                    className="report-image"
                    src={`http://localhost:5000${report.imageUrl}`}
                    alt={report.title}
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                ) : (
                  <div className="no-report-image">
                    <FaClipboardList />
                    <span>No Image Uploaded</span>
                  </div>
                )}

                <div className="report-card-content">
                  <div className="report-card-top">
                    <span className="report-category">
                      {report.category}
                    </span>

                    <span
                      className={`status-badge ${report.status
                        ?.toLowerCase()
                        .replace(" ", "-")}`}
                    >
                      {report.status}
                    </span>
                  </div>

                  <h3>{report.title}</h3>

                  <p className="report-description">
                    {report.description}
                  </p>

                  <div className="report-info">
                    <p>
                      <FaMapMarkerAlt />
                      {report.location?.address || "Location not provided"}
                    </p>

                    <p>
                      <FaCalendarAlt />
                      {formatDate(report.createdAt)}
                    </p>
                  </div>

                  <div className="report-card-footer">
                    <span className="priority-label">
                      Priority
                    </span>

                    <span
                      className={`priority-badge ${report.priority
                        ?.toLowerCase()}`}
                    >
                      {report.priority}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default MyReports;
