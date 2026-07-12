export default function Input({ label, error, className = "", ...props }) {
  return (
    <label className="block text-start">
      {label && <span className="mb-1.5 block text-sm font-medium text-ink">{label}</span>}
      <input
        className={`w-full rounded-2xl border border-gray-mid bg-white px-4 py-2.5 text-ink placeholder:text-muted transition-colors focus:border-violet focus:outline-none focus:ring-2 focus:ring-violet/20 ${className}`}
        {...props} type="number"
      />
      {error && <span className="mt-1 block text-xs text-red-600">{error}</span>}
    </label>
  );
}
