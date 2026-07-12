import { Outlet } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";
import ToastContainer from "../ui/Toast";
import FloatingWhatsAppButton from "./FloatingWhatsAppButton";
import CartDrawer from "../cart/CartDrawer";

export default function StorefrontLayout() {
  return (
    <div className="flex min-h-screen flex-col text-ink">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <ToastContainer />
      <CartDrawer />
      <FloatingWhatsAppButton />
    </div>
  );
}
