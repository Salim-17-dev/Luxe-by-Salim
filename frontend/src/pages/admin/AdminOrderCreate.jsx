import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Input from "../../components/ui/Input";
import Textarea from "../../components/ui/Textarea";
import Button from "../../components/ui/Button";
import { formatCurrency } from "../../lib/formatCurrency";
import { fetchAdminProducts } from "../../services/supabase/admin/adminProducts";
import { createAdminOrder } from "../../services/supabase/admin/adminOrders";
import { useDebouncedValue } from "../../hooks/useDebouncedValue";
import { getProductName } from "../../lib/localizationHelpers";

const initialForm = { customer_name: "", customer_email: "", customer_phone: "", customer_city: "", customer_address: "", notes: "" };

export default function AdminOrderCreate() {
  const { t, i18n } = useTranslation("admin");
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [orderMethod, setOrderMethod] = useState("whatsapp");
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [items, setItems] = useState([]);
  const [productSearch, setProductSearch] = useState("");
  const debouncedSearch = useDebouncedValue(productSearch, 300);
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleChange(field) {
    return (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  }

  function handleSearchChange(e) {
    const value = e.target.value;
    setProductSearch(value);
    if (!value) {
      setSearchResults([]);
      return;
    }
    setIsSearching(true);
    fetchAdminProducts({ search: value, per_page: 8 }).then((res) => {
      setSearchResults(res.data);
      setIsSearching(false);
    });
  }

  function addItem(product) {
    setItems((prev) => {
      const existing = prev.find((it) => it.product_id === product.id);
      if (existing) {
        return prev.map((it) => (it.product_id === product.id ? { ...it, quantity: it.quantity + 1 } : it));
      }
      return [...prev, { product_id: product.id, name: getProductName(product, i18n.language), price: product.price, quantity: 1 }];
    });
    setProductSearch("");
    setSearchResults([]);
  }

  function updateQuantity(productId, quantity) {
    setItems((prev) => prev.map((it) => (it.product_id === productId ? { ...it, quantity: Math.max(1, quantity) } : it)));
  }

  function removeItem(productId) {
    setItems((prev) => prev.filter((it) => it.product_id !== productId));
  }

  const subtotal = items.reduce((sum, it) => sum + it.price * it.quantity, 0);

  async function handleSubmit(e) {
    e.preventDefault();
    setErrors({});

    if (items.length === 0) {
      setErrors({ items: [t("orders.noItems")] });
      return;
    }

    setIsSubmitting(true);
    try {
      const order = await createAdminOrder({
        ...form,
        payment_method: paymentMethod,
        order_method: orderMethod,
        items: items.map((it) => ({ product_id: it.product_id, quantity: it.quantity })),
      });
      navigate(`/admin/commandes/${order.id}`, { state: { created: order.order_number } });
    } catch (err) {
      if (err.response?.status === 422) {
        setErrors(err.response.data.errors || {});
      } else {
        setErrors({ general: [t("orders.createManualDesc")] });
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <Link to="/admin/commandes" className="text-sm text-muted hover:text-[#D4AF37] dark:text-white/50 dark:hover:text-[#D4AF37]">
          ← {t("orders.backToOrders")}
        </Link>
        <h1 className="mt-2 font-display text-2xl font-bold text-ink dark:text-white">{t("orders.createManual")}</h1>
        <p className="mt-1 text-sm text-muted dark:text-white/50">{t("orders.createManualDesc")}</p>
      </div>

      <form onSubmit={handleSubmit} className="grid gap-5 lg:grid-cols-[1fr_360px]">
        <div className="space-y-5">
          <section className="rounded-2xl bg-white p-6 shadow-[0_2px_12px_rgba(0,0,0,0.06)] dark:bg-gray-900 dark:border dark:border-white/10">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label={t("orders.customer")} required value={form.customer_name} onChange={handleChange("customer_name")} error={errors.customer_name?.[0]} />
              <Input label="Email" type="email" required value={form.customer_email} onChange={handleChange("customer_email")} error={errors.customer_email?.[0]} />
              <Input label={t("orders.phone")} required value={form.customer_phone} onChange={handleChange("customer_phone")} error={errors.customer_phone?.[0]} />
              <Input label={t("orders.city")} required value={form.customer_city} onChange={handleChange("customer_city")} error={errors.customer_city?.[0]} />
              <div className="sm:col-span-2">
                <Textarea label={t("orders.address")} required rows={2} value={form.customer_address} onChange={handleChange("customer_address")} error={errors.customer_address?.[0]} />
              </div>
              <div className="sm:col-span-2">
                <Textarea label={t("orders.notes")} rows={2} value={form.notes} onChange={handleChange("notes")} />
              </div>
            </div>
          </section>

          <section className="rounded-2xl bg-white p-6 shadow-[0_2px_12px_rgba(0,0,0,0.06)] dark:bg-gray-900 dark:border dark:border-white/10">
            <h2 className="mb-3 font-semibold text-ink dark:text-white">{t("orders.selectProduct")}</h2>
            <div className="relative">
              <input
                value={productSearch}
                onChange={handleSearchChange}
                placeholder={t("products.search")}
                className="w-full rounded-xl border border-gray-mid bg-white px-4 py-2.5 text-sm focus:border-[#D4AF37] focus:outline-none dark:bg-gray-800 dark:border-white/20 dark:text-white"
              />
              {productSearch && (
                <div className="absolute z-10 mt-1 w-full overflow-hidden rounded-xl border border-gray-mid bg-white shadow-lg dark:bg-gray-800 dark:border-white/20">
                  {isSearching && <p className="px-4 py-3 text-sm text-muted">{t("common.loading", { defaultValue: "..." })}</p>}
                  {!isSearching && searchResults.length === 0 && (
                    <p className="px-4 py-3 text-sm text-muted">{t("common.noResults")}</p>
                  )}
                  {searchResults.map((product) => (
                    <button
                      type="button"
                      key={product.id}
                      onClick={() => addItem(product)}
                      className="flex w-full items-center justify-between px-4 py-2.5 text-start text-sm hover:bg-gray-light dark:hover:bg-white/5 dark:text-white"
                    >
                      <span>{getProductName(product, i18n.language)}</span>
                      <span className="text-muted">{formatCurrency(product.price)}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-4 space-y-2">
              {items.length === 0 && <p className="text-sm text-muted dark:text-white/40">{t("orders.noItems")}</p>}
              {items.map((it) => (
                <div key={it.product_id} className="flex items-center gap-3 rounded-xl border border-gray-mid/50 px-3 py-2 dark:border-white/10">
                  <span className="flex-1 truncate text-sm text-ink dark:text-white">{it.name}</span>
                  <input
                    type="number"
                    min={1}
                    value={it.quantity}
                    onChange={(e) => updateQuantity(it.product_id, parseInt(e.target.value, 10) || 1)}
                    className="w-16 rounded-lg border border-gray-mid px-2 py-1 text-center text-sm dark:bg-gray-800 dark:border-white/20 dark:text-white"
                  />
                  <span className="w-24 text-end text-sm font-medium text-ink dark:text-white">{formatCurrency(it.price * it.quantity)}</span>
                  <button type="button" onClick={() => removeItem(it.product_id)} className="text-sm text-red-600 hover:underline">
                    {t("orders.removeItem")}
                  </button>
                </div>
              ))}
            </div>
            {errors.items && <p className="mt-2 text-sm text-red-600">{errors.items[0]}</p>}
          </section>
        </div>

        <aside className="h-fit space-y-5">
          <section className="rounded-2xl bg-white p-6 shadow-[0_2px_12px_rgba(0,0,0,0.06)] dark:bg-gray-900 dark:border dark:border-white/10">
            <h2 className="mb-3 font-semibold text-ink dark:text-white">{t("orders.orderMethod")}</h2>
            <select
              value={orderMethod}
              onChange={(e) => setOrderMethod(e.target.value)}
              className="w-full rounded-xl border border-gray-mid bg-white px-3 py-2 text-sm dark:bg-gray-800 dark:border-white/20 dark:text-white"
            >
              <option value="whatsapp">{t("orders.orderMethodValues.whatsapp")}</option>
              <option value="website">{t("orders.orderMethodValues.website")}</option>
            </select>

            <h2 className="mb-3 mt-4 font-semibold text-ink dark:text-white">{t("orders.paymentMethod")}</h2>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className="w-full rounded-xl border border-gray-mid bg-white px-3 py-2 text-sm dark:bg-gray-800 dark:border-white/20 dark:text-white"
            >
              <option value="cod">{t("orders.paymentValues.cod")}</option>
              <option value="online">{t("orders.paymentValues.online")}</option>
            </select>

            <div className="mt-4 flex items-center justify-between border-t border-gray-mid/30 pt-4 text-sm dark:border-white/10">
              <span className="font-medium text-ink dark:text-white">{t("orders.subtotal")}</span>
              <span className="font-semibold text-[#D4AF37]">{formatCurrency(subtotal)}</span>
            </div>
          </section>

          {errors.general && <p className="text-sm text-red-600">{errors.general[0]}</p>}

          <Button type="submit" size="lg" className="w-full" isLoading={isSubmitting}>
            {t("orders.createOrder")}
          </Button>
        </aside>
      </form>
    </div>
  );
}
