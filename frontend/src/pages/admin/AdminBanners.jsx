import { useEffect, useState, useCallback } from "react";
import { useTranslation } from "react-i18next";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import AdminStateCard from "../../components/admin/AdminStateCard";
import { useToastStore } from "../../components/ui/Toast";
import {
  fetchAdminBanners,
  createBanner,
  updateBanner,
  deleteBanner,
} from "../../services/supabase/admin/adminBanners";

const initialForm = {
  title: { fr: "", ar: "" },
  subtitle: { fr: "", ar: "" },
  link_url: "",
  display_order: 0,
  is_active: true,
};

export default function AdminBanners() {
  const { t } = useTranslation(["admin", "common"]);
  const [banners, setBanners] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [imageFile, setImageFile] = useState(null);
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
      const res = await fetchAdminBanners();
      setBanners(res.data || []);
    } catch (err) {
      setError(err.message || t("common:error"));
      setBanners([]);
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
    setImageFile(null);
  }

  function startEdit(banner) {
    setEditingId(banner.id);
    setForm({
      title: banner.title || { fr: "", ar: "" },
      subtitle: banner.subtitle || { fr: "", ar: "" },
      link_url: banner.link_url || "",
      display_order: banner.display_order,
      is_active: banner.is_active,
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.fr.trim() && !form.title.ar.trim()) {
      showToast(t("banners.validation"));
      return;
    }
    setIsSaving(true);
    const fields = { ...form, image: imageFile };

    try {
      if (editingId) {
        await updateBanner(editingId, fields);
        showToast(t("common:saved"));
      } else {
        await createBanner(fields);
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
      await deleteBanner(pendingDeleteId);
      showToast(t("common:deleted"));
      await load();
    } catch (err) {
      showToast(err.message || t("banners.deleteFailed"));
    } finally {
      setDeleting(false);
      setConfirmOpen(false);
      setPendingDeleteId(null);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <div>
        <h1 className="mb-6 font-display text-2xl font-semibold text-ink dark:text-gray-100">{t("banners.title")}</h1>

        {loading ? (
          <AdminStateCard state="loading" title={t("banners.loading")} description={t("common:loading")} />
        ) : error ? (
          <AdminStateCard state="error" title={t("banners.errorTitle")} description={error} actionLabel={t("common:retry")} onAction={load} />
        ) : banners.length === 0 ? (
          <AdminStateCard state="empty" title={t("common.noResults")} description={t("banners.empty")} onAction={load} actionLabel={t("common:refresh")} />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
          {banners.map((banner) => (
            <div key={banner.id} className="overflow-hidden rounded-2xl bg-white shadow-[0_4px_20px_rgba(0,0,0,0.06)] dark:bg-gray-900 dark:border dark:border-white/10">
              <img src={banner.image_url} alt="" className="aspect-video w-full object-cover" />
              <div className="p-4">
                <p className="font-medium text-ink dark:text-gray-100">{banner.title?.fr || "—"}</p>
                <p className="mb-3 text-sm text-ink/60 dark:text-gray-400">{banner.subtitle?.fr}</p>
                <div className="flex gap-3 text-sm">
                  <button onClick={() => startEdit(banner)} className="text-[#C19B2E] hover:underline dark:text-[#D4AF37]">
                    {t("common:actions.edit")}
                  </button>
                  <button onClick={() => handleDelete(banner.id)} className="text-red-600 hover:underline dark:text-red-400">
                    {t("common:actions.delete")}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="h-fit space-y-4 rounded-2xl bg-white p-6 shadow-[0_4px_20px_rgba(0,0,0,0.06)] dark:bg-gray-900 dark:border dark:border-white/10">
        <h2 className="font-medium text-ink dark:text-gray-100">{editingId ? t("common:actions.edit") : t("banners.new")}</h2>

        <Input
          label={t("banners.titleFr")}
          value={form.title.fr}
          onChange={(e) => setForm((f) => ({ ...f, title: { ...f.title, fr: e.target.value } }))}
        />
        <Input
          label={t("banners.titleAr")}
          dir="rtl"
          value={form.title.ar}
          onChange={(e) => setForm((f) => ({ ...f, title: { ...f.title, ar: e.target.value } }))}
        />
        <Input
          label={t("banners.subtitleFr")}
          value={form.subtitle.fr}
          onChange={(e) => setForm((f) => ({ ...f, subtitle: { ...f.subtitle, fr: e.target.value } }))}
        />
        <Input
          label={t("banners.subtitleAr")}
          dir="rtl"
          value={form.subtitle.ar}
          onChange={(e) => setForm((f) => ({ ...f, subtitle: { ...f.subtitle, ar: e.target.value } }))}
        />
        <Input label={t("banners.link")} value={form.link_url} onChange={(e) => setForm((f) => ({ ...f, link_url: e.target.value }))} />
        <Input
          label={t("banners.order")}
          type="number"
          min="0"
          value={form.display_order}
          onChange={(e) => setForm((f) => ({ ...f, display_order: e.target.value }))}
        />

        <div>
          <span className="mb-1.5 block text-sm font-medium text-ink dark:text-gray-200">{t("banners.image")}</span>
          <input type="file" accept="image/*" className="text-sm text-ink dark:text-gray-300" onChange={(e) => setImageFile(e.target.files?.[0] || null)} />
        </div>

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
          <h3 className="text-lg font-semibold text-ink dark:text-white">{t("banners.deleteConfirmTitle")}</h3>
          <p className="text-sm text-muted">{t("banners.deleteConfirm")}</p>
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setConfirmOpen(false)}>{t("common:cancel")}</Button>
            <Button variant="danger" isLoading={deleting} onClick={confirmDelete}>{t("common:delete")}</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
