
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  FaHome,
  FaClipboardList,
  FaSearch,
  FaSignOutAlt,
  FaSync
} from "react-icons/fa";
import "./AdminDashboard.css";

function AdminDashboard() {
  const navigate = useNavigate();

  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");

  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const fetchReports = async () => {
    if (!token || !user) {
      navigate("/login");
      return;
    }

    if (!["Admin", "Officer"].includes(user.role)) {
      setError("Access denied. Admin or Officer access is required.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        "http://localhost:5000/api/reports",
        {
          headers: {
            Authorization: `Bearer ${token}`
          },
          params: {
            search,
            category,
            status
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

  useEffect(() => {
    fetchReports();
  }, [search, category, status]);

  const handleStatusChange = async (reportId, newStatus) => {
    try {
      await axios.put(
        `http://localhost:5000/api/reports/${reportId}/status`,
        { status: newStatus },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      fetchReports();
    } catch (err) {
      alert(
        err.response?.data?.message || "Status update failed."
      );
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <h2>CivicInfra AI</h2>
        <p className="admin-label">ADMIN PANEL</p>

        <Link to="/dashboard">
          <FaHome /> Citizen Dashboard
        </Link>

        <Link to="/my-reports">
          <FaClipboardList /> My Reports
        </Link>

        <button onClick={handleLogout}>
          <FaSignOutAlt /> Logout
        </button>
      </aside>

      <main className="admin-main">
        <header className="admin-header">
          <div>
            <h1>Report Management</h1>
            <p>Monitor and manage public infrastructure complaints.</p>
          </div>

          <button className="refresh-btn" onClick={fetchReports}>
            <FaSync /> Refresh
          </button>
        </header>

        <section className="admin-filters">
          <div className="admin-search">
            <FaSearch />
            <input
              type="text"
              placeholder="Search reports..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">All Categories</option>
            <option value="Pothole">Pothole</option>
            <option value="Drainage">Drainage</option>
            <option value="Garbage">Garbage</option>
            <option value="Streetlight">Streetlight</option>
            <option value="Water Pipeline">Water Pipeline</option>
            <option value="Other">Other</option>
          </select>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
          </select>
        </section>

        {error && <p className="admin-error">{error}</p>}

        <section className="admin-table-card">
          <h2>Citizen Reports ({reports.length})</h2>

          {loading ? (
            <p>Loading reports...</p>
          ) : reports.length === 0 ? (
            <p>No reports found.</p>
          ) : (
            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Issue</th>
                    <th>Category</th>
                    <th>Location</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th>Update Status</th>
                  </tr>
                </thead>

                <tbody>
                  {reports.map((report) => (
                    <tr key={report._id}>
                      <td>
                        <strong>{report.title}</strong>
                        <small>{report.description}</small>
                        {report.imageUrl && (
                          <a
                            href={`http://localhost:5000${report.imageUrl}`}
                            target="_blank"
                            rel="noreferrer"
                          >
                            View Image
                          </a>
                        )}
                      </td>

                      <td>{report.category}</td>
                      <td>{report.location?.address || "Not provided"}</td>
                      <td>{report.priority}</td>
                      <td>{report.status}</td>

                      <td>
                        <select
                          value={report.status}
                          onChange={(e) =>
                            handleStatusChange(report._id, e.target.value)
                          }
                        >
                          <option value="Pending">Pending</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Resolved">Resolved</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default AdminDashboard;
