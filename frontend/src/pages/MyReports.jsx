
import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import "./Dashboard.css";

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

  return (
    <div className="dashboard-container">
      <aside className="sidebar">
        <h2>🏙 CivicInfra AI</h2>
        <nav>
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/my-reports" className="active">My Reports</Link>
        </nav>
      </aside>

      <main className="dashboard-main">
        <h1>My Reports</h1>
        <p>Track the infrastructure issues you have reported.</p>

        {loading && <p>Loading reports...</p>}
        {error && <p className="dashboard-error">{error}</p>}

        {!loading && !error && reports.length === 0 && (
          <p>You haven't submitted any reports yet.</p>
        )}

        {!loading && !error && reports.map((report) => (
          <div className="report-item" key={report._id}>
            <div>
              <h3>{report.title}</h3>
              <p>{report.category}</p>
              <p>{report.description}</p>
              <p>{report.location?.address || "Location not provided"}</p>
            </div>

            <span className={`status ${report.status?.toLowerCase().replace(" ", "-")}`}>
              {report.status}
            </span>
          </div>
        ))}
      </main>
    </div>
  );
}

export default MyReports;
