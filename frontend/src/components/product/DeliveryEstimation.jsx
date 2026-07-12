import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { fetchDeliveryEstimates } from "../../services/supabase/deliveryEstimates";

export default function DeliveryEstimation() {
  const { t, i18n } = useTranslation("product");
  const [estimates, setEstimates] = useState([]);

  useEffect(() => {
    fetchDeliveryEstimates().then(setEstimates);
  }, [i18n.language]);

  if (!estimates.length) return null;

  return (
    <div className="mt-6 rounded-2xl bg-lavender/60 p-4">
      <div className="mb-3 flex items-center gap-2">
        <TruckIcon />
        <h3 className="text-sm font-semibold text-ink">{t("delivery.title")}</h3>
      </div>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {estimates.map((estimate) => (
          <div
            key={estimate.id}
            className="flex items-center justify-between rounded-xl bg-white/80 px-3 py-2 text-sm shadow-sm"
          >
            <span className="font-medium text-ink">{estimate.city}</span>
            <span className="text-violet-dark">
              {estimate.min_hours === estimate.max_hours
                ? t("delivery.hoursExact", { hours: estimate.max_hours })
                : t("delivery.hoursRange", { min: estimate.min_hours, max: estimate.max_hours })}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function TruckIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5 text-violet">
      <path d="M2 7h11v9H2z" />
      <path d="M13 10h4l3 3v3h-7z" />
      <circle cx="6" cy="18" r="1.6" />
      <circle cx="16.5" cy="18" r="1.6" />
    </svg>
  );
}
