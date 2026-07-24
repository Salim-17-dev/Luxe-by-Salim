import { useEffect, useState, useCallback } from "react";
import { useTranslation } from "react-i18next";
import Input from "../../components/ui/Input";
import Select from "../../components/ui/Select";
import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import AdminStateCard from "../../components/admin/AdminStateCard";
import { useToastStore } from "../../components/ui/Toast";
import {
  fetchAdminCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../../services/supabase/admin/adminCategories";

const initialForm = { name: { fr: "", ar: "" }, parent_id: "" };

function parseLocalizedValue(value) {
  if (!value) return "";

  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return "";

    try {
      const parsed = JSON.parse(trimmed);
      if (parsed && typeof parsed === "object") {
        return parseLocalizedValue(parsed);
      }
    } catch {
      return trimmed;
    }
  }

  if (typeof value === "object") {
    if (typeof value.fr === "string") {
      return parseLocalizedValue(value.fr);
    }
    if (typeof value.ar === "string") {
      return parseLocalizedValue(value.ar);
    }
    if (typeof value.value === "string") {
      return parseLocalizedValue(value.value);
    }
    return "";
  }

  return String(value);
}

function parseLocalizedName(value) {
  if (!value) return { fr: "", ar: "" };

  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return { fr: "", ar: "" };

    try {
      const parsed = JSON.parse(trimmed);
      if (parsed && typeof parsed === "object") {
        return {
          fr: parseLocalizedValue(parsed.fr),
          ar: parseLocalizedValue(parsed.ar),
        };
      }
    } catch {
      return { fr: trimmed, ar: "" };
    }
  }

  if (typeof value === "object") {
    return {
      fr: parseLocalizedValue(value.fr),
      ar: parseLocalizedValue(value.ar),
    };
  }

  return { fr: String(value), ar: "" };
}

function getCategoryNameParts(category) {
  const parsed = parseLocalizedName(category?.name);
  return {
    fr: parsed.fr || "",
    ar: parsed.ar || "",
  };
}

export default function AdminCategories() {
  const { t } = useTranslation(["admin", "common"]);
  const [categories, setCategories] = useState([]);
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

    const isMocked = import.meta.env.DEV && typeof window !== "undefined" && new URLSearchParams(window.location.search).get("mockCategories") === "1";

    if (isMocked) {
      setCategories([
        { id: 1, parent_id: null, name: '{"fr":"Chaussures","ar":"أحذية"}' },
        { id: 2, parent_id: 1, name: { fr: '{"fr":"Bottes","ar":"أحذية طويلة"}', ar: '{"fr":"Bottes","ar":"أحذية طويلة"}' } },
      ]);
      setLoading(false);
      return;
    }

    try {
      const res = await fetchAdminCategories();
      setCategories(res.data || []);
    } catch (err) {
      setError(err.message || t("common.error"));
      setCategories([]);
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    void load();
  }, [load]);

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
    const nameFr = String(form.name.fr || "").trim();
    const nameAr = String(form.name.ar || "").trim();
    if (!nameFr || !nameAr) {
      showToast(t("categories.validation"));
      return;
    }
    const duplicate = categories.some((cat) => cat.name?.fr?.toLowerCase() === nameFr.toLowerCase() && cat.id !== editingId);
    if (duplicate) {
      showToast(t("categories.duplicate"));
      return;
    }

    setIsSaving(true);
    const payload = { ...form, name: { fr: nameFr, ar: nameAr }, parent_id: form.parent_id || null };

    try {
      if (editingId) {
        await updateCategory(editingId, payload);
        showToast(t("common.saved"));
      } else {
        await createCategory(payload);
        showToast(t("common.created"));
      }
      resetForm();
      await load();
    } catch (err) {
      showToast(err.message || t("common.error"));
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
      await deleteCategory(pendingDeleteId);
      showToast(t("common.deleted"));
      await load();
    } catch (err) {
      showToast(err.message || t("categories.deleteFailed"));
    } finally {
      setDeleting(false);
      setConfirmOpen(false);
      setPendingDeleteId(null);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <div>
        <h1 className="mb-6 font-display text-2xl font-semibold text-ink dark:text-gray-100">{t("categories.title")}</h1>

        {loading ? (
          <AdminStateCard state="loading" title={t("common.loading")} description={t("categories.loading")} />
        ) : error ? (
          <AdminStateCard state="error" title={t("common.error")} description={error} actionLabel={t("common.retry")} onAction={load} />
        ) : categories.length === 0 ? (
          <AdminStateCard state="empty" title={t("common.noResults")} description={t("categories.empty")} onAction={load} actionLabel={t("common.refresh")} />
        ) : (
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
              {categories.map((cat) => {
                const name = getCategoryNameParts(cat);
                return (
                  <tr key={cat.id} className="border-b border-gray-light last:border-0 hover:bg-gray-light/50 dark:border-white/10 dark:hover:bg-white/5">
                    <td className="p-4 text-ink dark:text-gray-100">{cat.parent_id ? `— ${name.fr}` : name.fr}</td>
                    <td className="p-4 text-ink dark:text-gray-100" dir="rtl">{name.ar}</td>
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
                );
              })}
            </tbody>
          </table>
        </div>
        )}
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
