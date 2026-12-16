import { useContext } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { AuthContext } from "../context/authContext";

export function ProtectedRoute() {
  const authContext = useContext(AuthContext);
  if (!authContext) {
    throw new Error("ProtectedRoute must be used within AuthProvider");
  }

  const { isAuthenticated, loading } = authContext;

  if (loading) {
    return null;
  }

  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
}

export function GuestRoute() {
  const authContext = useContext(AuthContext);
  if (!authContext) {
    throw new Error("GuestRoute must be used within AuthProvider");
  }

  const { isAuthenticated, loading } = authContext;

  if (loading) {
    return null;
  }

  return isAuthenticated ? <Navigate to="/dashboard" replace /> : <Outlet />;
}
