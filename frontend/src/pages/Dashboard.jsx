
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  FaCity,
  FaHome,
  FaClipboardList,
  FaClock,
  FaCheckCircle,
  FaSignOutAlt,
  FaUserCircle,
  FaPlusCircle
} from "react-icons/fa";

import "./Dashboard.css";

function Dashboard() {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const token = localStorage.getItem("token");

  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchReports = async () => {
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

    fetchReports();
  }, [token, navigate]);

  const pending = reports.filter(
    (report) => report.status === "Pending"
  ).length;

  const inProgress = reports.filter(
    (report) => report.status === "In Progress"
  ).length;

  const resolved = reports.filter(
    (report) => report.status === "Resolved"
  ).length;

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div className="dashboard-container">

      <aside className="sidebar">
        <h2><FaCity /> CivicInfra AI</h2>

        <nav>
          <Link to="/dashboard" className="active">
            <FaHome /> Dashboard
          </Link>

          <Link to="/my-reports">
            <FaClipboardList /> My Reports
          </Link>

          <Link to="/submit-report">
            <FaPlusCircle /> Submit Report
          </Link>

        </nav>

        <button className="logout-btn" onClick={handleLogout}>
          <FaSignOutAlt /> Logout
        </button>
      </aside>

      <main className="dashboard-main">

        <header className="dashboard-header">
          <div>
            <h1>Citizen Dashboard</h1>
            <p>Monitor your infrastructure reports.</p>
          </div>

          <div className="profile">
            <FaUserCircle />
            <span>{user.name || "Citizen"}</span>
          </div>
        </header>

        <section className="welcome-section">
          <h2>Welcome, {user.name || "Citizen"}!</h2>
          <p>
            Help build safer and smarter communities
            by reporting infrastructure issues.
          </p>
        </section>

        <section className="stats-grid">

          <div className="stat-card">
            <FaClipboardList />
            <h3>Total Reports</h3>
            <h2>{reports.length}</h2>
          </div>

          <div className="stat-card">
            <FaClock />
            <h3>Pending Reports</h3>
            <h2>{pending}</h2>
          </div>

          <div className="stat-card">
            <FaHome />
            <h3>In Progress</h3>
            <h2>{inProgress}</h2>
          </div>

          <div className="stat-card">
            <FaCheckCircle />
            <h3>Resolved Reports</h3>
            <h2>{resolved}</h2>
          </div>

        </section>

        <section className="recent-reports">
          <h2>My Recent Reports</h2>

          {loading && <p>Loading reports...</p>}

          {error && <p className="dashboard-error">{error}</p>}

          {!loading && !error && reports.length === 0 && (
            <p>No reports submitted yet.</p>
          )}

          {!loading && reports.slice(0, 5).map((report) => (
            <div className="report-item" key={report._id}>
              <div>
                <h3>{report.title}</h3>
                <p>{report.category}</p>
              </div>

              <span className={`status ${report.status
                ?.toLowerCase()
                .replace(" ", "-")}`}>
                {report.status}
              </span>
            </div>
          ))}
        </section>

      </main>
    </div>
  );
}

export default Dashboard;
