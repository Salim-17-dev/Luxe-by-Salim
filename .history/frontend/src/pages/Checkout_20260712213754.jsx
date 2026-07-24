import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Seo } from "../hooks/useSeo";
import Input from "../components/ui/Input";
import Textarea from "../components/ui/Textarea";
import Button from "../components/ui/Button";
import { useCartStore } from "../features/cart/cartStore";
import { createOrder } from "../services/supabase/orders";
import { buildOrderConfirmationLink } from "../services/whatsapp";
import { formatCurrency } from "../lib/formatCurrency";
import { useShippingSettings } from "../hooks/useShippingSettings";

function resolveText(value) {
  if (!value) return "";
  if (typeof value === "string") {
    const t = value.trim();
    if (t.startsWith("{")) {
      try {
        const p = JSON.parse(t);
        if (p && typeof p === "object") return p.fr || p.ar || Object.values(p)[0] || "";
      } catch (e) {
        // ignore parse error
      }
    }
    return value;
  }
  if (typeof value === "object") return value.fr || value.ar || Object.values(value)[0] || "";
  return String(value);
}

const initialForm = {
  customer_name: "",
  customer_phone: "",
  customer_city: "",
  customer_address: "",
  notes: "",
};

export default function Checkout() {
  const { t } = useTranslation(["checkout", "common"]);
  const items = useCartStore((s) => s.items);
  const promoCode = useCartStore((s) => s.promoCode);
  const subtotal = useCartStore((s) => s.subtotal());
  const clearCart = useCartStore((s) => s.clearCart);
  const { flatRate, freeShippingThreshold } = useShippingSettings();

  const shippingFee = subtotal >= freeShippingThreshold ? 0 : flatRate;
  const total = subtotal + shippingFee;

  const [form, setForm] = useState(initialForm);
  const [orderMethod, setOrderMethod] = useState("website");
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  function handleChange(field) {
    return (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError("");
    setErrors({});

    try {
      const order = await createOrder({
        ...form,
        promo_code: promoCode || undefined,
        payment_method: paymentMethod,
        order_method: orderMethod,
        items: items.map((item) => ({ product_id: item.productId, quantity: item.quantity })),
      });
      clearCart();
      setConfirmedOrder(order);

      if (orderMethod === "whatsapp") {
        window.open(buildOrderConfirmationLink(order), "_blank");
      }
    } catch (err) {
      if (err.response?.status === 422) {
        setErrors(err.response.data.errors || {});
      } else {
        setSubmitError(err.message || "Une erreur est survenue lors de l'envoi de la commande.");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  if (items.length === 0 && !confirmedOrder) {
    return <Navigate to="/panier" replace />;
  }

  if (confirmedOrder) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center sm:px-6">
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 200 }}>
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full gradient-violet shadow-[0_8px_32px_rgba(124, 58, 237,0.35)]">
            <CheckIcon className="h-10 w-10 text-white" />
          </div>
          <h1 className="mb-3 font-display text-2xl font-semibold text-ink">{t("successTitle")}</h1>
          <p className="mb-2 text-ink/70">{t("successText", { orderNumber: confirmedOrder.order_number })}</p>
          {confirmedOrder.order_method === "website" && (
            <p className="mb-6 text-sm text-violet-dark font-medium">{t("websiteOrderConfirmed")}</p>
          )}
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
            {confirmedOrder.order_method === "whatsapp" && (
              <Button as="a" href={buildOrderConfirmationLink(confirmedOrder)} target="_blank" rel="noopener noreferrer">
                {t("continueWhatsapp")}
              </Button>
            )}
            <Button as={Link} to="/" variant="secondary">
              {t("common:actions.backToShop")}
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <Seo title={t("title")} />
      <h1 className="mb-8 font-display text-3xl font-semibold text-ink">{t("title")}</h1>

      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        {/* Left: form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Contact info */}
          <section className="rounded-2xl bg-white p-6 shadow-[0_4px_20px_rgba(0,0,0,0.06)]">
            <h2 className="mb-5 font-display text-lg font-semibold text-ink">{t("sections.contact")}</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label={t("form.fullName")} required value={form.customer_name} onChange={handleChange("customer_name")} error={errors.customer_name?.[0]} />
              <Input label={t("form.phone")} required value={form.customer_phone} onChange={handleChange("customer_phone")} error={errors.customer_phone?.[0]} />
              <Input label={t("form.city")} required value={form.customer_city} onChange={handleChange("customer_city")} error={errors.customer_city?.[0]} />
              <div className="sm:col-span-2">
                <Textarea label={t("form.address")} required rows={2} value={form.customer_address} onChange={handleChange("customer_address")} error={errors.customer_address?.[0]} />
              </div>
              <div className="sm:col-span-2">
                <Textarea label={t("form.notes")} placeholder={t("form.notesPlaceholder")} rows={2} value={form.notes} onChange={handleChange("notes")} />
              </div>
            </div>
          </section>

          {/* Payment method */}
          <section className="rounded-2xl bg-white p-6 shadow-[0_4px_20px_rgba(0,0,0,0.06)]">
            <h2 className="mb-5 font-display text-lg font-semibold text-ink">{t("paymentMethod")}</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <MethodCard
                selected={paymentMethod === "cod"}
                onClick={() => setPaymentMethod("cod")}
                icon={<CodIcon />}
                title={t("cod")}
                description={t("codDesc")}
              />
              <MethodCard
                selected={paymentMethod === "online"}
                onClick={() => setPaymentMethod("online")}
                icon={<OnlineIcon />}
                title={t("online")}
                description={t("onlineComingSoon")}
                badge={t("comingSoon")}
              />
            </div>
          </section>

          {/* Order method */}
          <section className="rounded-2xl bg-white p-6 shadow-[0_4px_20px_rgba(0,0,0,0.06)]">
            <h2 className="mb-5 font-display text-lg font-semibold text-ink">{t("orderMethod")}</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <MethodCard
                selected={orderMethod === "website"}
                onClick={() => setOrderMethod("website")}
                icon={<WebsiteIcon />}
                title={t("websiteOrder")}
                description={t("websiteOrderDesc")}
              />
              <MethodCard
                selected={orderMethod === "whatsapp"}
                onClick={() => setOrderMethod("whatsapp")}
                icon={<WhatsAppIcon />}
                title={t("whatsappOrder")}
                description={t("whatsappOrderDesc")}
              />
            </div>
          </section>

          {submitError && (
            <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">{t("errorGeneric")}</p>
          )}

          <Button type="submit" size="lg" className="w-full" isLoading={isSubmitting}>
            {orderMethod === "whatsapp" ? t("confirmOrderWhatsapp") : t("confirmOrder")}
          </Button>

          <Link to="/panier" className="block text-center text-sm text-muted hover:text-violet transition-colors">
            ← {t("common:actions.backToShop")}
          </Link>
        </form>

        {/* Right: order summary */}
        <aside className="h-fit rounded-2xl bg-gradient-to-br from-lavender to-blush p-6 shadow-[0_4px_20px_rgba(124, 58, 237,0.1)] lg:sticky lg:top-24">
          <h2 className="mb-4 font-display text-lg font-semibold text-ink">{t("orderSummary")}</h2>
          <ul className="mb-4 space-y-3">
            {items.map((item) => (
              <li key={item.productId} className="flex items-center gap-3">
                {item.image && (
                  <img src={item.image} alt={resolveText(item.name)} className="h-12 w-12 rounded-xl object-cover" />
                )}
                <div className="flex-1 min-w-0">
                  <p className="truncate text-sm font-medium text-ink">{resolveText(item.name)}</p>
                  <p className="text-xs text-muted">× {item.quantity}</p>
                </div>
                <span className="text-sm font-medium text-ink">{formatCurrency(item.price * item.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="space-y-2 border-t border-white/60 pt-4 text-sm">
            <SummaryRow label={t("subtotal")} value={formatCurrency(subtotal)} />
            <SummaryRow label={t("shipping")} value={shippingFee > 0 ? formatCurrency(shippingFee) : t("freeShipping")} />
            <div className="flex items-baseline justify-between border-t border-white/60 pt-3 font-semibold text-ink">
              <span>{t("total")}</span>
              <span className="text-lg text-violet">{formatCurrency(total)}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

function MethodCard({ selected, onClick, icon, title, description, badge }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileTap={{ scale: 0.98 }}
      className={`relative flex flex-col items-start gap-2 rounded-2xl border-2 p-4 text-start transition-all duration-200 ${
        selected
          ? "border-violet bg-violet/5 shadow-[0_4px_16px_rgba(124, 58, 237,0.2)]"
          : "border-gray-mid bg-white hover:border-violet/50"
      }`}
    >
      {badge && (
        <span className="absolute top-3 end-3 rounded-full bg-violet/10 px-2 py-0.5 text-[10px] font-semibold text-violet">
          {badge}
        </span>
      )}
      <div className={`flex h-10 w-10 items-center justify-center rounded-xl transition-colors ${selected ? "gradient-violet text-white" : "bg-gray-light text-muted"}`}>
        {icon}
      </div>
      <div>
        <p className={`font-semibold text-sm ${selected ? "text-violet" : "text-ink"}`}>{title}</p>
        <p className="mt-0.5 text-xs text-muted leading-relaxed">{description}</p>
      </div>
      <div className={`absolute top-4 end-4 h-4 w-4 rounded-full border-2 transition-all ${selected ? "border-violet bg-violet" : "border-gray-mid"} ${badge ? "top-10" : ""}`}>
        {selected && <span className="flex h-full w-full items-center justify-center"><span className="h-1.5 w-1.5 rounded-full bg-white" /></span>}
      </div>
    </motion.button>
  );
}

function SummaryRow({ label, value }) {
  return (
    <div className="flex justify-between text-ink/70">
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}

function CheckIcon({ className }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}><polyline points="20 6 9 17 4 12" /></svg>;
}
function CodIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5"><rect x="2" y="7" width="20" height="14" rx="2" /><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" /><line x1="12" y1="12" x2="12" y2="16" /><line x1="10" y1="14" x2="14" y2="14" /></svg>;
}
function OnlineIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5"><rect x="1" y="4" width="22" height="16" rx="2" /><line x1="1" y1="10" x2="23" y2="10" /></svg>;
}
function WebsiteIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5"><circle cx="12" cy="12" r="10" /><line x1="2" y1="12" x2="22" y2="12" /><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" /></svg>;
}
function WhatsAppIcon() {
  return <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z" /></svg>;
}
