import { useTranslation } from "react-i18next";
import { Seo } from "../hooks/useSeo";
import { formatCurrency } from "../lib/formatCurrency";
import { useEffect, useState } from "react";
import { fetchSettings } from "../services/supabase/settings";

export default function About() {
  const { t } = useTranslation("about");
  const [threshold, setThreshold] = useState(500);

  useEffect(() => {
    fetchSettings().then((settings) => {
      if (settings.free_shipping_threshold) {
        setThreshold(Number(settings.free_shipping_threshold));
      }
    });
  }, []);

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
      <Seo title={t("title")} />
      <h1 className="mb-10 text-center font-display text-3xl font-semibold text-ink">{t("title")}</h1>

      <section className="mb-10">
        <h2 className="mb-3 font-display text-xl font-semibold text-violet-dark">{t("storyTitle")}</h2>
        <p className="leading-relaxed text-ink/80">{t("storyText")}</p>
      </section>

      <section className="mb-10">
        <h2 className="mb-3 font-display text-xl font-semibold text-violet-dark">{t("missionTitle")}</h2>
        <p className="leading-relaxed text-ink/80">{t("missionText")}</p>
      </section>

      <section>
        <h2 className="mb-3 font-display text-xl font-semibold text-violet-dark">{t("deliveryTitle")}</h2>
        <p className="leading-relaxed text-ink/80">
          {t("deliveryText", { amount: formatCurrency(threshold, { withSymbol: false }) })}
        </p>
      </section>
    </div>
  );
}
