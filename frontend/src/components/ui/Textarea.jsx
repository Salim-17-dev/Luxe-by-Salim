export default function Textarea({ label, error, className = "", value, defaultValue, ...props }) {
  const safeValue = value ?? defaultValue ?? "";

  return (
    <label className="block text-start">
      {label && <span className="mb-1.5 block text-sm font-medium text-ink dark:text-gray-200">{label}</span>}
      <textarea
        className={`w-full rounded-2xl border border-[#E5E7EB] bg-white px-4 py-2.5 text-ink placeholder:text-muted transition-colors focus:border-[#D4AF37] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/20 dark:border-white/20 dark:bg-gray-800 dark:text-gray-100 dark:placeholder:text-gray-500 ${className}`}
        value={safeValue}
        {...props}
      />
      {error && <span className="mt-1 block text-xs text-red-600">{error}</span>}
    </label>
  );
}
