import { useState } from "react";
import { useTranslation } from "react-i18next";

export default function NewsletterForm({ compact = false }) {
  const { t } = useTranslation("home");
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    setSubscribed(true);
    setEmail("");
  }

  if (subscribed) {
    return <p className="text-sm font-medium text-[#D4AF37]">{t("newsletter.success")}</p>;
  }

  return (
    <form onSubmit={handleSubmit} className={`flex gap-2 ${compact ? "" : "mx-auto max-w-md"}`}>
      <input
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder={t("newsletter.placeholder")}
        className="w-full min-w-0 rounded-xl border border-gray-mid bg-white px-4 py-2.5 text-sm focus:border-[#D4AF37] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/20"
      />
      <button
        type="submit"
        className="shrink-0 rounded-xl bg-[#D4AF37] px-5 py-2.5 text-sm font-medium text-black transition-colors hover:bg-[#b8962e]"
      >
        {t("newsletter.button")}
      </button>
    </form>
  );
}
