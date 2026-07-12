import { useState } from "react";
import { useTranslation } from "react-i18next";
import Input from "../components/ui/Input";
import Textarea from "../components/ui/Textarea";
import Button from "../components/ui/Button";
import SocialLinks from "../components/layout/SocialLinks";
import { Seo } from "../hooks/useSeo";
import { sendContactMessage } from "../services/supabase/contact";

const initialForm = { name: "", email: "", phone: "", subject: "", message: "" };

export default function Contact() {
  const { t } = useTranslation("contact");
  const [form, setForm] = useState(initialForm);
  const [status, setStatus] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleChange(field) {
    return (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setIsSubmitting(true);
    setStatus(null);

    try {
      await sendContactMessage(form);
      setStatus("success");
      setForm(initialForm);
    } catch {
      setStatus("error");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <Seo title={t("title")} />
      <h1 className="mb-2 text-center font-display text-3xl font-semibold text-ink">{t("title")}</h1>
      <p className="mb-10 text-center text-ink/70">{t("subtitle")}</p>

      <div className="mb-10 flex flex-col items-center gap-3">
        <span className="text-sm font-medium text-ink/70">{t("socials")}</span>
        <SocialLinks />
      </div>

      <form onSubmit={handleSubmit} className="mx-auto max-w-xl space-y-4">
        <Input label={t("form.name")} required value={form.name} onChange={handleChange("name")} />
        <Input label={t("form.email")} type="email" value={form.email} onChange={handleChange("email")} />
        <Input label={t("form.phone")} value={form.phone} onChange={handleChange("phone")} />
        <Input label={t("form.subject")} value={form.subject} onChange={handleChange("subject")} />
        <Textarea label={t("form.message")} required rows={5} value={form.message} onChange={handleChange("message")} />

        {status === "success" && <p className="text-sm text-violet-dark">{t("form.success")}</p>}
        {status === "error" && <p className="text-sm text-red-600">{t("form.error")}</p>}

        <Button type="submit" size="lg" className="w-full" isLoading={isSubmitting}>
          {t("form.submit")}
        </Button>
      </form>
    </div>
  );
}
