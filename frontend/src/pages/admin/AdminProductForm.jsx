import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Input from "../../components/ui/Input";
import Textarea from "../../components/ui/Textarea";
import Select from "../../components/ui/Select";
import Button from "../../components/ui/Button";
import ImageUploader from "../../components/admin/ImageUploader";
import { useToastStore } from "../../components/ui/Toast";
import { supabase } from "../../lib/supabaseClient";
import { PRODUCT_COLORS } from "../../lib/constants";
import { fetchAdminCategories } from "../../services/supabase/admin/adminCategories";
import {
  fetchAdminProduct,
  createProduct,
  updateProduct,
  uploadProductImages,
  deleteProductImage,
} from "../../services/supabase/admin/adminProducts";

const initialForm = {
  category_id: "",
  name_fr: "",
  name_ar: "",
  description_fr: "",
  description_ar: "",
  price: "",
  sale_price: "",
  stock: "0",
  low_stock_threshold: "5",
  is_featured: false,
  is_active: true,
  sku: "",
  color: "",
};

export default function AdminProductForm() {
  const { t } = useTranslation(["admin", "common"]);
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(id);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [images, setImages] = useState([]);
  const [pendingFiles, setPendingFiles] = useState([]);
  const pendingFilesRef = useRef([]);
  const [isSaving, setIsSaving] = useState(false);
  const showToast = useToastStore((s) => s.showToast);

  useEffect(() => {
    fetchAdminCategories().then((res) => setCategories(res.data));
  }, []);

  useEffect(() => {
    if (!isEditing) return;
    fetchAdminProduct(id).then((product) => {
      setForm({
        category_id: product.category_id,
        name_fr: product.name_fr || "",
        name_ar: product.name_ar || "",
        description_fr: product.description_fr || "",
        description_ar: product.description_ar || "",
        price: product.price,
        sale_price: product.sale_price ?? "",
        stock: product.stock,
        low_stock_threshold: product.low_stock_threshold,
        is_featured: product.is_featured,
        is_active: product.is_active,
        sku: product.sku || "",
        color: product.color || "",
      });
      setImages(product.images);
    });
  }, [id, isEditing]);

  function updateField(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setIsSaving(true);

    const filesToUpload = Array.isArray(pendingFilesRef.current) ? [...pendingFilesRef.current] : [];
    const payload = {
      ...form,
      sale_price: form.sale_price || null,
      color: form.color || null,
    };

    try {
      const { data: sessionData } = await supabase.auth.getUser();
      const user = sessionData?.user || null;
      if (!user) {
        showToast(t("common:notAuthenticated") || "You must be signed in to perform this action.");
        setIsSaving(false);
        return;
      }

      if (isEditing) {
        await updateProduct(id, payload);
        if (filesToUpload.length > 0) {
          const uploadedImages = await uploadProductImages(id, filesToUpload);
          setImages(uploadedImages?.data || []);
        }
        navigate("/admin/produits");
      } else {
        const created = await createProduct(payload);
        if (filesToUpload.length > 0) {
          const uploadedImages = await uploadProductImages(created.id, filesToUpload);
          setImages(uploadedImages?.data || []);
        }
        pendingFilesRef.current = [];
        setPendingFiles([]);
        navigate(`/admin/produits/${created.id}/modifier`, { replace: true });
        return;
      }
    } catch (err) {
      showToast(err?.message || t("common:error") || "An error occurred");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleUploadImages(files) {
    const fileArr = Array.from(files || []);
    if (fileArr.length === 0) return;

    // Update pending files immutably and mirror into ref
    setPendingFiles((prev) => {
      const next = [...(Array.isArray(prev) ? prev : []), ...fileArr];
      pendingFilesRef.current = next;
      return next;
    });

    if (isEditing) {
      const updatedImages = await uploadProductImages(id, fileArr);
      setImages(updatedImages.data);
    } else {
      const previews = fileArr.map((file, idx) => ({
        id: -(Date.now() + idx + Math.floor(Math.random() * 100000)),
        url: URL.createObjectURL(file),
        is_primary: (images.length + idx) === 0,
        sourceFile: file,
      }));
      setImages((imgs) => imgs.concat(previews));
    }
  }

  async function handleDeleteImage(imageId) {
    if (!isEditing && String(imageId).startsWith("-")) {
      const removedPreview = images.find((img) => img.id === imageId);

      if (removedPreview?.sourceFile) {
        // Remove by matching name/size/lastModified to avoid identity issues
        pendingFilesRef.current = (pendingFilesRef.current || []).filter((file) => {
          try {
            return !(file.name === removedPreview.sourceFile.name && file.size === removedPreview.sourceFile.size && file.lastModified === removedPreview.sourceFile.lastModified);
          } catch (e) {
            return file !== removedPreview.sourceFile;
          }
        });
      } else if ((pendingFilesRef.current || []).length > 0) {
        pendingFilesRef.current = (pendingFilesRef.current || []).slice(0, -1);
      }

      setPendingFiles(Array.isArray(pendingFilesRef.current) ? [...pendingFilesRef.current] : []);
      setImages((imgs) => imgs.filter((img) => img.id !== imageId));
      return;
    }
    const result = await deleteProductImage(id, imageId);
    setImages(result?.data || []);
  }

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-6 font-display text-2xl font-semibold text-ink dark:text-gray-100">
        {isEditing ? t("products.edit") : t("products.new")}
      </h1>

      <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl bg-white p-6 shadow-[0_4px_20px_rgba(0,0,0,0.06)] dark:bg-gray-900 dark:border dark:border-white/10">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label={t("products.nameFr")}
            required
            value={form.name_fr}
            onChange={(e) => updateField("name_fr", e.target.value)}
          />
          <Input
            label={t("products.nameAr")}
            required
            dir="rtl"
            value={form.name_ar}
            onChange={(e) => updateField("name_ar", e.target.value)}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Textarea
            label={t("products.descriptionFr")}
            rows={4}
            value={form.description_fr}
            onChange={(e) => updateField("description_fr", e.target.value)}
          />
          <Textarea
            label={t("products.descriptionAr")}
            rows={4}
            dir="rtl"
            value={form.description_ar}
            onChange={(e) => updateField("description_ar", e.target.value)}
          />
        </div>

        <Select
          label={t("products.category")}
          required
          value={form.category_id}
          onChange={(e) => updateField("category_id", e.target.value)}
        >
          <option value="" disabled>
            —
          </option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.parent_id ? `\u2014 ${cat.name_fr || cat.name?.fr || ""}` : (cat.name_fr || cat.name?.fr || "")}
            </option>
          ))}
        </Select>

        <div className="grid gap-4 sm:grid-cols-3">
          <Input
            label={t("products.price")}
            type="number"
            step="0.01"
            min="0"
            required
            value={form.price}
            onChange={(e) => updateField("price", e.target.value)}
          />
          <Input
            label={t("products.comparePrice")}
            type="number"
            step="0.01"
            min="0"
            value={form.sale_price}
            onChange={(e) => updateField("sale_price", e.target.value)}
          />
          <Input label={t("products.sku")} value={form.sku} onChange={(e) => updateField("sku", e.target.value)} />
        </div>

        <Select label={t("products.color")} value={form.color} onChange={(e) => updateField("color", e.target.value)}>
          <option value="">—</option>
          {Object.keys(PRODUCT_COLORS).map((key) => (
            <option key={key} value={key}>
              {t(`shop:colors.${key}`)}
            </option>
          ))}
        </Select>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label={t("products.stock")}
            type="number"
            min="0"
            required
            value={form.stock}
            onChange={(e) => updateField("stock", e.target.value)}
          />
          <Input
            label={t("products.lowStockThreshold")}
            type="number"
            min="0"
            value={form.low_stock_threshold}
            onChange={(e) => updateField("low_stock_threshold", e.target.value)}
          />
        </div>

        <div className="flex gap-6">
          <label className="flex items-center gap-2 text-sm text-ink dark:text-gray-200">
            <input
              type="checkbox"
              checked={form.is_featured}
              onChange={(e) => updateField("is_featured", e.target.checked)}
            />
            {t("products.featured")}
          </label>
          <label className="flex items-center gap-2 text-sm text-ink dark:text-gray-200">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => updateField("is_active", e.target.checked)}
            />
            {t("products.active")}
          </label>
        </div>

        <div>
          <p className="mb-2 text-sm font-medium text-ink dark:text-gray-200">{t("products.images")}</p>
          <ImageUploader images={images} onUpload={handleUploadImages} onDelete={handleDeleteImage} />
        </div>

        <Button type="submit" size="lg" isLoading={isSaving}>
          {t("common:actions.save")}
        </Button>
      </form>
    </div>
  );
}
