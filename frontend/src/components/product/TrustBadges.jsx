import { useTranslation } from "react-i18next";

export default function TrustBadges() {
  const { t } = useTranslation("product");

  const items = [
    { key: "secure", icon: <ShieldIcon /> },
    { key: "delivery", icon: <BoltIcon /> },
    { key: "quality", icon: <SealIcon /> },
  ];

  return (
    <div className="mt-6 grid grid-cols-3 gap-2 border-t border-gray-light pt-5">
      {items.map((item) => (
        <div key={item.key} className="flex flex-col items-center gap-1.5 text-center">
          <span className="text-violet">{item.icon}</span>
          <span className="text-[11px] font-medium leading-tight text-ink/70">{t(`trust.${item.key}`)}</span>
        </div>
      ))}
    </div>
  );
}

function ShieldIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-6 w-6">
      <path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3Z" />
      <path d="M9 12l2 2 4-4" />
    </svg>
  );
}

function BoltIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-6 w-6">
      <path d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z" />
    </svg>
  );
}

function SealIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-6 w-6">
      <circle cx="12" cy="9" r="6" />
      <path d="M8.5 14 7 22l5-3 5 3-1.5-8" />
    </svg>
  );
}
