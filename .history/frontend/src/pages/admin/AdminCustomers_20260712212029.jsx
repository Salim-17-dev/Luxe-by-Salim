import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import Spinner from "../../components/ui/Spinner";
import { formatCurrency } from "../../lib/formatCurrency";
import { fetchAdminCustomers } from "../../services/supabase/admin/adminCustomers";

export default function AdminCustomers() {
  const { t } = useTranslation("admin");
  const [customers, setCustomers] = useState(null);

  useEffect(() => {
    fetchAdminCustomers().then(setCustomers).catch(() => setCustomers([]));
  }, []);

  if (!customers) {
    return (
      <div className="flex justify-center py-20">
        <Spinner />
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-6 font-display text-2xl font-semibold text-ink dark:text-gray-100">{t("customers.title")}</h1>

      <div className="overflow-x-auto rounded-2xl bg-white shadow-[0_4px_20px_rgba(0,0,0,0.06)] dark:bg-gray-900 dark:border dark:border-white/10">
        <table className="w-full text-start text-sm">
          <thead className="border-b border-gray-light text-ink/60 dark:border-white/10 dark:text-gray-400">
            <tr>
              <th className="p-4 text-start">{t("customers.name")}</th>
              <th className="p-4 text-start">{t("customers.phone")}</th>
              <th className="p-4 text-start">{t("customers.ordersCount")}</th>
              <th className="p-4 text-start">{t("customers.totalSpent")}</th>
              <th className="p-4 text-start">{t("customers.lastOrder")}</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((customer) => (
              <tr key={customer.customer_phone} className="border-b border-gray-light last:border-0 hover:bg-gray-light/50 dark:border-white/10 dark:hover:bg-white/5">
                <td className="p-4 text-ink dark:text-gray-100">{customer.customer_name}</td>
                <td className="p-4 text-ink dark:text-gray-200">{customer.customer_phone}</td>
                <td className="p-4 text-ink dark:text-gray-200">{customer.orders_count}</td>
                <td className="p-4 text-ink dark:text-gray-200">{formatCurrency(customer.total_spent)}</td>
                <td className="p-4 text-ink dark:text-gray-200">{new Date(customer.last_order_at).toLocaleDateString()}</td>
              </tr>
            ))}
            {customers.length === 0 && (
              <tr>
                <td colSpan={5} className="p-6 text-center text-ink/50 dark:text-gray-500">
                  {t("common.noResults")}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
