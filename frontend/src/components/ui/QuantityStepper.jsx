export default function QuantityStepper({ value, onChange, min = 1, max = 99 }) {
  return (
    <div className="inline-flex items-center rounded-full border border-gray-mid bg-white">
      <button
        type="button"
        className="px-3.5 py-2 text-lg text-ink transition-colors hover:text-violet disabled:opacity-30"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        aria-label="-"
      >
        −
      </button>
      <span className="w-10 text-center font-medium">{value}</span>
      <button
        type="button"
        className="px-3.5 py-2 text-lg text-ink transition-colors hover:text-violet disabled:opacity-30"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label="+"
      >
        +
      </button>
    </div>
  );
}
