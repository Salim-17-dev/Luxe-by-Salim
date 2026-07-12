import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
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

  async function load() {
    const res = await fetchAdminBanners();
    setBanners(res.data);
  }

  useEffect(() => {
    load();
  }, []);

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
    setIsSaving(true);
    const fields = { ...form, image: imageFile };

    try {
      if (editingId) {
        await updateBanner(editingId, fields);
      } else {
        await createBanner(fields);
      }
      resetForm();
      await load();
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm(t("common.confirmDelete"))) return;
    await deleteBanner(id);
    load();
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <div>
        <h1 className="mb-6 font-display text-2xl font-semibold text-ink dark:text-gray-100">{t("banners.title")}</h1>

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
    </div>
  );
}
