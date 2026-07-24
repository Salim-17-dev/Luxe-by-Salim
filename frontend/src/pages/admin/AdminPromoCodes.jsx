import { useEffect, useState, useCallback } from "react";
import { useTranslation } from "react-i18next";
import Input from "../../components/ui/Input";
import Select from "../../components/ui/Select";
import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import AdminStateCard from "../../components/admin/AdminStateCard";
import { useToastStore } from "../../components/ui/Toast";
import { formatCurrency } from "../../lib/formatCurrency";
import {
  fetchAdminPromoCodes,
  createPromoCode,
  updatePromoCode,
  deletePromoCode,
} from "../../services/supabase/admin/adminPromoCodes";

const initialForm = {
  code: "",
  type: "percentage",
  value: "",
  min_order_amount: "",
  expires_at: "",
  usage_limit: "",
  is_active: true,
};

export default function AdminPromoCodes() {
  const { t } = useTranslation(["admin", "common"]);
  const [codes, setCodes] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const showToast = useToastStore((s) => s.showToast);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setCodes(await fetchAdminPromoCodes());
    } catch (err) {
      setError(err.message || t("common:error"));
      setCodes([]);
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    void load();
  }, [load]);

  function resetForm() {
    setEditingId(null);
    setForm(initialForm);
  }

  function startEdit(promo) {
    setEditingId(promo.id);
    setForm({
      code: promo.code,
      type: promo.type,
      value: promo.value,
      min_order_amount: promo.min_order_amount ?? "",
      expires_at: promo.expires_at ? promo.expires_at.slice(0, 10) : "",
      usage_limit: promo.usage_limit ?? "",
      is_active: promo.is_active,
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.code.trim()) {
      showToast(t("promotions.validation"));
      return;
    }
    if (!form.value || Number(form.value) <= 0) {
      showToast(t("promotions.valueValidation"));
      return;
    }
    setIsSaving(true);
    const payload = {
      ...form,
      code: form.code.trim(),
      min_order_amount: form.min_order_amount || null,
      expires_at: form.expires_at || null,
      usage_limit: form.usage_limit || null,
    };

    try {
      if (editingId) {
        await updatePromoCode(editingId, payload);
        showToast(t("common:saved"));
      } else {
        await createPromoCode(payload);
        showToast(t("common:created"));
      }
      resetForm();
      await load();
    } catch (err) {
      showToast(err.message || t("common:error"));
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(id) {
    setPendingDeleteId(id);
    setConfirmOpen(true);
  }

  async function confirmDelete() {
    if (!pendingDeleteId) return;
    setDeleting(true);
    try {
      await deletePromoCode(pendingDeleteId);
      showToast(t("common:deleted"));
      await load();
    } catch (err) {
      showToast(err.message || t("promotions.deleteFailed"));
    } finally {
      setDeleting(false);
      setConfirmOpen(false);
      setPendingDeleteId(null);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <div>
        <h1 className="mb-6 font-display text-2xl font-semibold text-ink dark:text-gray-100">{t("promotions.title")}</h1>

        {loading ? (
          <AdminStateCard state="loading" title={t("promotions.loading")} description={t("common:loading")} />
        ) : error ? (
          <AdminStateCard state="error" title={t("promotions.errorTitle")} description={error} actionLabel={t("common:retry")} onAction={load} />
        ) : codes.length === 0 ? (
          <AdminStateCard state="empty" title={t("common.noResults")} description={t("promotions.empty")} onAction={load} actionLabel={t("common:refresh")} />
        ) : (
          <div className="overflow-x-auto rounded-2xl bg-white shadow-[0_4px_20px_rgba(0,0,0,0.06)] dark:bg-gray-900 dark:border dark:border-white/10">
          <table className="w-full text-start text-sm">
            <thead className="border-b border-gray-light text-ink/60 dark:border-white/10 dark:text-gray-400">
              <tr>
                <th className="p-4 text-start">{t("promotions.code")}</th>
                <th className="p-4 text-start">{t("promotions.value")}</th>
                <th className="p-4 text-start">{t("promotions.timesUsed")}</th>
                <th className="p-4 text-start">{t("common.actions")}</th>
              </tr>
            </thead>
            <tbody>
              {codes.map((promo) => (
                <tr key={promo.id} className="border-b border-gray-light last:border-0 hover:bg-gray-light/50 dark:border-white/10 dark:hover:bg-white/5">
                  <td className="p-4 font-medium text-ink dark:text-gray-100">{promo.code}</td>
                  <td className="p-4 text-ink dark:text-gray-200">
                    {promo.type === "percentage" ? `${promo.value}%` : formatCurrency(promo.value)}
                  </td>
                  <td className="p-4 text-ink dark:text-gray-200">
                    {promo.times_used}
                    {promo.usage_limit ? ` / ${promo.usage_limit}` : ""}
                  </td>
                  <td className="p-4">
                    <div className="flex gap-3">
                      <button onClick={() => startEdit(promo)} className="text-[#C19B2E] hover:underline dark:text-[#D4AF37]">
                        {t("common:actions.edit")}
                      </button>
                      <button onClick={() => handleDelete(promo.id)} className="text-red-600 hover:underline dark:text-red-400">
                        {t("common:actions.delete")}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {codes.length === 0 && (
                <tr>
                  <td colSpan={4} className="p-6 text-center text-ink/50 dark:text-gray-500">
                    {t("common.noResults")}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="h-fit space-y-4 rounded-2xl bg-white p-6 shadow-[0_4px_20px_rgba(0,0,0,0.06)] dark:bg-gray-900 dark:border dark:border-white/10">
        <h2 className="font-medium text-ink dark:text-gray-100">{editingId ? t("common:actions.edit") : t("promotions.new")}</h2>

        <Input
          label={t("promotions.code")}
          required
          value={form.code}
          onChange={(e) => setForm((f) => ({ ...f, code: e.target.value }))}
        />

        <Select
          label={t("promotions.type")}
          value={form.type}
          onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
        >
          <option value="percentage">{t("promotions.percentage")}</option>
          <option value="fixed">{t("promotions.fixed")}</option>
        </Select>

        <Input
          label={t("promotions.value")}
          type="number"
          step="0.01"
          min="0"
          required
          value={form.value}
          onChange={(e) => setForm((f) => ({ ...f, value: e.target.value }))}
        />

        <Input
          label={t("promotions.minOrder")}
          type="number"
          step="0.01"
          min="0"
          value={form.min_order_amount}
          onChange={(e) => setForm((f) => ({ ...f, min_order_amount: e.target.value }))}
        />

        <Input
          label={t("promotions.expiresAt")}
          type="date"
          value={form.expires_at}
          onChange={(e) => setForm((f) => ({ ...f, expires_at: e.target.value }))}
        />

        <Input
          label={t("promotions.usageLimit")}
          type="number"
          min="1"
          value={form.usage_limit}
          onChange={(e) => setForm((f) => ({ ...f, usage_limit: e.target.value }))}
        />

        <label className="flex items-center gap-2 text-sm text-ink dark:text-gray-200">
          <input
            type="checkbox"
            checked={form.is_active}
            onChange={(e) => setForm((f) => ({ ...f, is_active: e.target.checked }))}
          />
          {t("products.active")}
        </label>

        <div className="flex gap-3">
          <Button type="submit" isLoading={isSaving}>
            {t("common:actions.save")}
          </Button>
          {editingId && (
            <Button type="button" variant="ghost" onClick={resetForm}>
              {t("common:actions.cancel")}
            </Button>
          )}
        </div>
      </form>
      <Modal isOpen={confirmOpen} onClose={() => setConfirmOpen(false)}>
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-ink dark:text-white">{t("promotions.deleteConfirmTitle")}</h3>
          <p className="text-sm text-muted">{t("promotions.deleteConfirm")}</p>
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setConfirmOpen(false)}>{t("common:cancel")}</Button>
            <Button variant="danger" isLoading={deleting} onClick={confirmDelete}>{t("common:delete")}</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
