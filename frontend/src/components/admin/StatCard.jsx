export default function StatCard({ label, value, icon, trend, trendLabel, color = "gold" }) {
  const colors = {
    gold: "bg-[#D4AF37]/10 text-[#8a6e1a] dark:bg-[#D4AF37]/20 dark:text-[#D4AF37]",
    green: "bg-green-50 text-green-600 dark:bg-green-900/30 dark:text-green-400",
    blue: "bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400",
    orange: "bg-orange-50 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400",
    ink: "bg-gray-100 text-ink dark:bg-white/10 dark:text-white",
  };

  const isPositive = trend > 0;
  const isNeutral = trend === undefined || trend === null;

  return (
    <div className="rounded-2xl bg-white p-5 shadow-[0_2px_12px_rgba(0,0,0,0.06)] transition-all hover:shadow-[0_4px_20px_rgba(212,175,55,0.15)] border border-transparent hover:border-[#D4AF37]/20 dark:bg-gray-900 dark:shadow-none dark:border dark:border-white/10">
      <div className="mb-4 flex items-start justify-between">
        {icon && (
          <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${colors[color]}`}>
            {icon}
          </div>
        )}
        {!isNeutral && (
          <span className={`flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${
            isPositive
              ? "bg-green-50 text-green-600 dark:bg-green-900/30 dark:text-green-400"
              : "bg-red-50 text-red-600 dark:bg-red-900/30 dark:text-red-400"
          }`}>
            {isPositive ? "↑" : "↓"} {Math.abs(trend)}%
          </span>
        )}
      </div>
      <p className="font-display text-2xl font-bold text-ink dark:text-white">{value}</p>
      <p className="mt-1 text-sm text-muted dark:text-white/50">{label}</p>
      {trendLabel && <p className="mt-1 text-xs text-muted/70 dark:text-white/30">{trendLabel}</p>}
    </div>
  );
}
