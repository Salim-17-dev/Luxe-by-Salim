import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import Input from "../../components/ui/Input";
import Select from "../../components/ui/Select";
import Button from "../../components/ui/Button";
import {
  fetchAdminCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../../services/supabase/admin/adminCategories";

const initialForm = { name: { fr: "", ar: "" }, parent_id: "" };

export default function AdminCategories() {
  const { t } = useTranslation(["admin", "common"]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  async function load() {
    const res = await fetchAdminCategories();
    setCategories(res.data);
  }

  useEffect(() => {
    load();
  }, []);

  function startEdit(category) {
    setEditingId(category.id);
    setForm({ name: category.name, parent_id: category.parent_id || "" });
  }

  function resetForm() {
    setEditingId(null);
    setForm(initialForm);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setIsSaving(true);
    const payload = { ...form, parent_id: form.parent_id || null };

    try {
      if (editingId) {
        await updateCategory(editingId, payload);
      } else {
        await createCategory(payload);
      }
      resetForm();
      await load();
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm(t("common.confirmDelete"))) return;
    await deleteCategory(id);
    load();
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <div>
        <h1 className="mb-6 font-display text-2xl font-semibold text-ink dark:text-gray-100">{t("categories.title")}</h1>

        <div className="overflow-x-auto rounded-2xl bg-white shadow-[0_4px_20px_rgba(0,0,0,0.06)] dark:bg-gray-900 dark:border dark:border-white/10">
          <table className="w-full text-start text-sm">
            <thead className="border-b border-gray-light text-ink/60 dark:border-white/10 dark:text-gray-400">
              <tr>
                <th className="p-4 text-start">{t("categories.nameFr")}</th>
                <th className="p-4 text-start">{t("categories.nameAr")}</th>
                <th className="p-4 text-start">{t("common.actions")}</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((cat) => (
                <tr key={cat.id} className="border-b border-gray-light last:border-0 hover:bg-gray-light/50 dark:border-white/10 dark:hover:bg-white/5">
                  <td className="p-4 text-ink dark:text-gray-100">{cat.parent_id ? `— ${cat.name.fr}` : cat.name.fr}</td>
                  <td className="p-4 text-ink dark:text-gray-100" dir="rtl">{cat.name.ar}</td>
                  <td className="p-4">
                    <div className="flex gap-3">
                      <button onClick={() => startEdit(cat)} className="text-[#C19B2E] hover:underline dark:text-[#D4AF37]">
                        {t("common:actions.edit")}
                      </button>
                      <button onClick={() => handleDelete(cat.id)} className="text-red-600 hover:underline dark:text-red-400">
                        {t("common:actions.delete")}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="h-fit space-y-4 rounded-2xl bg-white p-6 shadow-[0_4px_20px_rgba(0,0,0,0.06)] dark:bg-gray-900 dark:border dark:border-white/10">
        <h2 className="font-medium text-ink dark:text-gray-100">{editingId ? t("common:actions.edit") : t("categories.new")}</h2>

        <Input
          label={t("categories.nameFr")}
          required
          value={form.name.fr}
          onChange={(e) => setForm((f) => ({ ...f, name: { ...f.name, fr: e.target.value } }))}
        />
        <Input
          label={t("categories.nameAr")}
          required
          dir="rtl"
          value={form.name.ar}
          onChange={(e) => setForm((f) => ({ ...f, name: { ...f.name, ar: e.target.value } }))}
        />

        <Select
          label={t("categories.parent")}
          value={form.parent_id}
          onChange={(e) => setForm((f) => ({ ...f, parent_id: e.target.value }))}
        >
          <option value="">{t("categories.none")}</option>
          {categories
            .filter((cat) => !cat.parent_id && cat.id !== editingId)
            .map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name.fr}
              </option>
            ))}
        </Select>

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
