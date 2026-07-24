import { Suspense, lazy } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import StorefrontLayout from "../components/layout/StorefrontLayout";
import AdminLayout from "../components/admin/AdminLayout";
import AdminGuard from "./AdminGuard";
import Spinner from "../components/ui/Spinner";

const Shop = lazy(() => import("../pages/Shop"));
const NewArrivals = lazy(() => import("../pages/NewArrivals"));
const Promotions = lazy(() => import("../pages/Promotions"));
const ProductDetails = lazy(() => import("../pages/ProductDetails"));
const Favorites = lazy(() => import("../pages/Favorites"));
const Cart = lazy(() => import("../pages/Cart"));
const Checkout = lazy(() => import("../pages/Checkout"));
const Contact = lazy(() => import("../pages/Contact"));
const About = lazy(() => import("../pages/About"));
const NotFound = lazy(() => import("../pages/NotFound"));

const AdminLogin = lazy(() => import("../pages/admin/AdminLogin"));
const AdminDashboard = lazy(() => import("../pages/admin/AdminDashboard"));
const AdminProducts = lazy(() => import("../pages/admin/AdminProducts"));
const AdminProductForm = lazy(() => import("../pages/admin/AdminProductForm"));
const AdminCategories = lazy(() => import("../pages/admin/AdminCategories"));
const AdminOrders = lazy(() => import("../pages/admin/AdminOrders"));
const AdminOrderCreate = lazy(() => import("../pages/admin/AdminOrderCreate"));
const AdminOrderDetail = lazy(() => import("../pages/admin/AdminOrderDetail"));
const AdminPromoCodes = lazy(() => import("../pages/admin/AdminPromoCodes"));
const AdminBanners = lazy(() => import("../pages/admin/AdminBanners"));
const AdminCustomers = lazy(() => import("../pages/admin/AdminCustomers"));
const AdminSettings = lazy(() => import("../pages/admin/AdminSettings"));
const AdminContactMessages = lazy(() => import("../pages/admin/AdminContactMessages"));
const ReclamationsPage = lazy(() => import("../pages/reclamations/ReclamationsPage"));
const TechniciansPage = lazy(() => import("../pages/reclamations/TechniciansPage"));
const InterventionsPage = lazy(() => import("../pages/reclamations/InterventionsPage"));

function PageFallback() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <Spinner />
    </div>
  );
}

export default function AppRoutes() {
  return (
    <Suspense fallback={<PageFallback />}>
      <Routes>
        <Route element={<StorefrontLayout />}>
          <Route path="/" element={<Shop />} />
          <Route path="/boutique" element={<Navigate to="/" replace />} />
          <Route path="/nouveautes" element={<NewArrivals />} />
          <Route path="/promotions" element={<Promotions />} />
          <Route path="/produit/:slug" element={<ProductDetails />} />
          <Route path="/favoris" element={<Favorites />} />
          <Route path="/panier" element={<Cart />} />
          <Route path="/commande" element={<Checkout />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/a-propos" element={<About />} />
          <Route path="*" element={<NotFound />} />
        </Route>

        <Route path="/admin/connexion" element={<AdminLogin />} />

        <Route element={<AdminGuard />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="produits" element={<AdminProducts />} />
            <Route path="produits/nouveau" element={<AdminProductForm />} />
            <Route path="produits/:id/modifier" element={<AdminProductForm />} />
            <Route path="categories" element={<AdminCategories />} />
            <Route path="commandes" element={<AdminOrders />} />
            <Route path="commandes/nouvelle" element={<AdminOrderCreate />} />
            <Route path="commandes/:id" element={<AdminOrderDetail />} />
            <Route path="promotions" element={<AdminPromoCodes />} />
            <Route path="bannieres" element={<AdminBanners />} />
            <Route path="clients" element={<AdminCustomers />} />
            <Route path="messages" element={<AdminContactMessages />} />
            <Route path="reclamations" element={<ReclamationsPage />} />
            <Route path="techniciens" element={<TechniciansPage />} />
            <Route path="interventions" element={<InterventionsPage />} />
            <Route path="parametres" element={<AdminSettings />} />
          </Route>
        </Route>
      </Routes>
    </Suspense>
  );
}
