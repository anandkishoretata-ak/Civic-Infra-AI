
import {
  useCallback,
  useEffect,
  useMemo,
  useState
} from "react";

import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

import {
  FaHome,
  FaClipboardList,
  FaSearch,
  FaSignOutAlt,
  FaSync,
  FaFileAlt,
  FaClock,
  FaSpinner,
  FaCheckCircle,
  FaTimes
} from "react-icons/fa";

import "./AdminDashboard.css";

const API_URL = "http://localhost:5000/api";

const EMPTY_STATISTICS = {
  totalReports: 0,
  pendingReports: 0,
  inProgressReports: 0,
  resolvedReports: 0,
  categoryStats: []
};

function AdminDashboard() {
  const navigate = useNavigate();

  const [reports, setReports] = useState([]);
  const [statistics, setStatistics] = useState(EMPTY_STATISTICS);

  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");

  const token = localStorage.getItem("token");

  const user = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  }, []);

  const authHeaders = {
    Authorization: `Bearer ${token}`
  };

  // Debounced search: wait 400ms after typing.
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 400);

    return () => clearTimeout(timer);
  }, [search]);

  // Check user access.
  const checkAccess = useCallback(() => {
    if (!token || !user) {
      navigate("/login");
      return false;
    }

    if (!["Admin", "Officer"].includes(user.role)) {
      setError("Access denied. Admin or Officer access is required.");
      setLoading(false);
      setStatsLoading(false);
      return false;
    }

    return true;
  }, [token, user, navigate]);

  // Fetch reports with search and filters.
  const fetchReports = useCallback(async () => {
    if (!checkAccess()) return;

    try {
      setLoading(true);
      setError("");

      const response = await axios.get(`${API_URL}/reports`, {
        headers: authHeaders,
        params: {
          search: debouncedSearch.trim(),
          category,
          status
        }
      });

      setReports(response.data.reports || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load reports."
      );
    } finally {
      setLoading(false);
    }
  }, [checkAccess, debouncedSearch, category, status, token]);

  // Fetch dashboard statistics.
  const fetchStatistics = useCallback(async () => {
    if (!checkAccess()) return;

    try {
      setStatsLoading(true);

      const response = await axios.get(`${API_URL}/reports/stats`, {
        headers: authHeaders
      });

      setStatistics({
        ...EMPTY_STATISTICS,
        ...(response.data.statistics || {})
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load dashboard statistics."
      );
    } finally {
      setStatsLoading(false);
    }
  }, [checkAccess, token]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  useEffect(() => {
    fetchStatistics();
  }, [fetchStatistics]);

  // Refresh reports and statistics.
  const handleRefresh = async () => {
    await Promise.all([
      fetchReports(),
      fetchStatistics()
    ]);
  };

  // Clear all filters.
  const handleClearFilters = () => {
    setSearch("");
    setDebouncedSearch("");
    setCategory("");
    setStatus("");
  };

  // Update report status.
  const handleStatusChange = async (reportId, newStatus) => {
    try {
      await axios.put(
        `${API_URL}/reports/${reportId}/status`,
        { status: newStatus },
        { headers: authHeaders }
      );

      await Promise.all([
        fetchReports(),
        fetchStatistics()
      ]);
    } catch (err) {
      alert(
        err.response?.data?.message || "Status update failed."
      );
    }
  };

  // Logout.
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const statusData = [
    {
      label: "Pending",
      count: statistics.pendingReports,
      color: "#f59e0b"
    },
    {
      label: "In Progress",
      count: statistics.inProgressReports,
      color: "#3b82f6"
    },
    {
      label: "Resolved",
      count: statistics.resolvedReports,
      color: "#16a34a"
    }
  ];

  const total = statistics.totalReports || 0;

  return (
    <div className="admin-layout">

      {/* Sidebar */}
      <aside className="admin-sidebar">

        <h2>CivicInfra AI</h2>

        <p className="admin-label">ADMIN PANEL</p>

        <Link to="/admin-dashboard">
          <FaHome /> Admin Dashboard
        </Link>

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

      {/* Main Dashboard */}
      <main className="admin-main">

        {/* Header */}
        <header className="admin-header">

          <div>
            <h1>Admin Dashboard</h1>

            <p>
              Monitor statistics and manage public infrastructure reports.
            </p>
          </div>

          <button
            className="refresh-btn"
            onClick={handleRefresh}
          >
            <FaSync /> Refresh
          </button>

        </header>

        {/* Error Message */}
        {error && (
          <p className="admin-error">
            {error}
          </p>
        )}

        {/* Statistics Cards */}
        <section className="stats-grid">

          <div className="stat-card total-card">
            <div className="stat-icon">
              <FaFileAlt />
            </div>

            <div>
              <p>Total Reports</p>
              <h2>
                {statsLoading ? "..." : statistics.totalReports}
              </h2>
            </div>
          </div>

          <div className="stat-card pending-card">
            <div className="stat-icon">
              <FaClock />
            </div>

            <div>
              <p>Pending Reports</p>
              <h2>
                {statsLoading ? "..." : statistics.pendingReports}
              </h2>
            </div>
          </div>

          <div className="stat-card progress-card">
            <div className="stat-icon">
              <FaSpinner />
            </div>

            <div>
              <p>In Progress</p>
              <h2>
                {statsLoading ? "..." : statistics.inProgressReports}
              </h2>
            </div>
          </div>

          <div className="stat-card resolved-card">
            <div className="stat-icon">
              <FaCheckCircle />
            </div>

            <div>
              <p>Resolved Reports</p>
              <h2>
                {statsLoading ? "..." : statistics.resolvedReports}
              </h2>
            </div>
          </div>

        </section>

        {/* Charts */}
        <section className="charts-grid">

          {/* Status Chart */}
          <div className="chart-card">

            <h2>Reports by Status</h2>

            {statsLoading ? (
              <p>Loading statistics...</p>
            ) : (
              <div className="status-chart">

                {statusData.map((item) => {
                  const percentage = total
                    ? (item.count / total) * 100
                    : 0;

                  return (
                    <div
                      className="chart-row"
                      key={item.label}
                    >

                      <div className="chart-label">
                        <span>{item.label}</span>
                        <strong>{item.count}</strong>
                      </div>

                      <div className="chart-track">
                        <div
                          className="chart-fill"
                          style={{
                            width: `${percentage}%`,
                            backgroundColor: item.color
                          }}
                        />
                      </div>

                    </div>
                  );
                })}

              </div>
            )}

          </div>

          {/* Category Chart */}
          <div className="chart-card">

            <h2>Reports by Category</h2>

            {statsLoading ? (
              <p>Loading statistics...</p>
            ) : statistics.categoryStats.length === 0 ? (
              <p>No category data available.</p>
            ) : (
              <div className="category-chart">

                {statistics.categoryStats.map((item) => {
                  const percentage = total
                    ? (item.count / total) * 100
                    : 0;

                  return (
                    <div
                      className="chart-row"
                      key={item._id}
                    >

                      <div className="chart-label">
                        <span>{item._id}</span>
                        <strong>{item.count}</strong>
                      </div>

                      <div className="chart-track">
                        <div
                          className="chart-fill category-fill"
                          style={{
                            width: `${percentage}%`
                          }}
                        />
                      </div>

                    </div>
                  );
                })}

              </div>
            )}

          </div>

        </section>

        {/* Search and Filters */}
        <section className="admin-filters">

          <div className="admin-search">
            <FaSearch />

            <input
              type="text"
              placeholder="Search reports..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            {search && (
              <button
                type="button"
                className="search-clear-btn"
                aria-label="Clear search"
                onClick={() => setSearch("")}
              >
                <FaTimes />
              </button>
            )}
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

          <button
            type="button"
            className="clear-filters-btn"
            onClick={handleClearFilters}
          >
            Clear Filters
          </button>

        </section>

        {/* Reports Table */}
        <section className="admin-table-card">

          <h2>
            Citizen Reports ({reports.length})
          </h2>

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
                        <strong>
                          {report.title || "Untitled Report"}
                        </strong>

                        <small>
                          {report.description}
                        </small>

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

                      <td>
                        {report.location?.address || "Not provided"}
                      </td>

                      <td>{report.priority}</td>

                      <td>{report.status}</td>

                      <td>
                        <select
                          value={report.status}
                          onChange={(e) =>
                            handleStatusChange(
                              report._id,
                              e.target.value
                            )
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
