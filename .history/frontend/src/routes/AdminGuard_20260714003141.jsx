import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAdminAuthStore } from "../features/auth/adminAuthStore";
import Spinner from "../components/ui/Spinner";

export default function AdminGuard() {
  const { isAuthenticated, isLoading } = useAdminAuthStore();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/connexion" state={{ from: location }} replace />;
  }

  return <Outlet />;
}
