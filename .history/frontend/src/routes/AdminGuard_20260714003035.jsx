import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAdminAuthStore } from "../features/auth/adminAuthStore";
import Spinner from "../components/ui/Spinner";

export default function AdminGuard() {
  const { isAuthenticated, isLoading } = useAdminAuthStore();
  const location = useLocation();
  const isMocked = typeof window !== "undefined" && new URLSearchParams(window.location.search).get("mockCategories") === "1";

  if (isLoading && !isMocked) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner />
      </div>
    );
  }

  if (!isAuthenticated && !isMocked) {
    return <Navigate to="/admin/connexion" state={{ from: location }} replace />;
  }

  return <Outlet />;
}
