import { useEffect, useState, useCallback } from "react";
import { useTranslation } from "react-i18next";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import AdminStateCard from "../../components/admin/AdminStateCard";
import { fetchAdminSettings, updateAdminSettings } from "../../services/supabase/admin/adminSettings";
import { useToastStore } from "../../components/ui/Toast";

export default function AdminSettings() {
  const { t } = useTranslation(["admin", "common"]);
  const [form, setForm] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const showToast = useToastStore((s) => s.showToast);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setForm(await fetchAdminSettings());
    } catch (err) {
      setError(err.message || t("common:error"));
      setForm(null);
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    void load();
  }, [load]);

  function updateField(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setIsSaving(true);
    try {
      const updated = await updateAdminSettings(form);
      setForm(updated);
      showToast(t("settings.saved"));
    } catch (err) {
      showToast(err.message || t("common:error"));
    } finally {
      setIsSaving(false);
    }
  }

  if (loading) return <AdminStateCard state="loading" title={t("settings.loading")} description={t("common:loading")} />;
  if (error || !form) return <AdminStateCard state="error" title={t("settings.errorTitle")} description={error || t("settings.errorMessage")} actionLabel={t("common:retry")} onAction={load} />;

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="mb-6 font-display text-2xl font-semibold text-ink dark:text-gray-100">{t("settings.title")}</h1>

      <form onSubmit={handleSubmit} className="space-y-6 rounded-2xl bg-white p-6 shadow-[0_4px_20px_rgba(0,0,0,0.06)] dark:bg-gray-900 dark:border dark:border-white/10">
        <div>
          <h2 className="mb-3 font-medium text-ink dark:text-gray-100">{t("settings.shipping")}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label={t("settings.flatRate")}
              type="number"
              step="0.01"
              min="0"
              value={form.flat_shipping_rate || ""}
              onChange={(e) => updateField("flat_shipping_rate", e.target.value)}
            />
            <Input
              label={t("settings.freeThreshold")}
              type="number"
              step="0.01"
              min="0"
              value={form.free_shipping_threshold || ""}
              onChange={(e) => updateField("free_shipping_threshold", e.target.value)}
            />
          </div>
        </div>

        <div>
          <h2 className="mb-3 font-medium text-ink dark:text-gray-100">{t("settings.social")}</h2>
          <div className="space-y-4">
            <Input
              label={t("settings.whatsapp")}
              value={form.whatsapp_number || ""}
              onChange={(e) => updateField("whatsapp_number", e.target.value)}
            />
            <Input
              label={t("settings.instagram")}
              value={form.instagram_url || ""}
              onChange={(e) => updateField("instagram_url", e.target.value)}
            />
            <Input
              label={t("settings.facebook")}
              value={form.facebook_url || ""}
              onChange={(e) => updateField("facebook_url", e.target.value)}
            />
            <Input
              label={t("settings.tiktok")}
              value={form.tiktok_url || ""}
              onChange={(e) => updateField("tiktok_url", e.target.value)}
            />
          </div>
        </div>

        <Button type="submit" isLoading={isSaving}>
          {t("common:actions.save")}
        </Button>
      </form>
    </div>
  );
}
