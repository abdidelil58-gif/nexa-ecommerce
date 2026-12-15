
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

function AdminRoute() {
  const { isAuthenticated, customer } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (customer?.role !== "admin") {
    return <Navigate to="/account" replace />;
  }

  return <Outlet />;
}

export default AdminRoute;
