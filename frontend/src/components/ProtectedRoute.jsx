
import { Navigate, Outlet } from "react-router-dom";

function ProtectedRoute({ allowedRoles }) {
  const token = localStorage.getItem("token");

  let user = null;

  try {
    user = JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    user = null;
  }

  // Check login credentials
  if (!token || !user || !user.role) {
    return <Navigate to="/login" replace />;
  }

  // Check user permissions
  if (!allowedRoles.includes(user.role)) {
    if (user.role === "Admin" || user.role === "Officer") {
      return <Navigate to="/admin-dashboard" replace />;
    }

    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
