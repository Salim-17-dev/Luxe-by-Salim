import { formatCurrency } from "../../lib/formatCurrency";

const ABSOLUTE_MIN = 0;
const ABSOLUTE_MAX = 1500;
const STEP = 10;

export default function PriceRangeSlider({ minValue, maxValue, onChange }) {
  const min = minValue ?? ABSOLUTE_MIN;
  const max = maxValue ?? ABSOLUTE_MAX;

  const minPercent = ((min - ABSOLUTE_MIN) / (ABSOLUTE_MAX - ABSOLUTE_MIN)) * 100;
  const maxPercent = ((max - ABSOLUTE_MIN) / (ABSOLUTE_MAX - ABSOLUTE_MIN)) * 100;

  function handleMinChange(e) {
    const value = Math.min(Number(e.target.value), max - STEP);
    onChange({ min: value <= ABSOLUTE_MIN ? null : value, max: maxValue });
  }

  function handleMaxChange(e) {
    const value = Math.max(Number(e.target.value), min + STEP);
    onChange({ min: minValue, max: value >= ABSOLUTE_MAX ? null : value });
  }

  return (
    <div>
      <div className="relative mb-4 h-[18px]">
        <div className="absolute top-1/2 h-1.5 w-full -translate-y-1/2 rounded-full bg-gray-mid" />
        <div
          className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full gradient-violet"
          style={{ insetInlineStart: `${minPercent}%`, insetInlineEnd: `${100 - maxPercent}%` }}
        />
        <input
          type="range"
          min={ABSOLUTE_MIN}
          max={ABSOLUTE_MAX}
          step={STEP}
          value={min}
          onChange={handleMinChange}
          className="price-range-input"
          aria-label="Prix minimum"
        />
        <input
          type="range"
          min={ABSOLUTE_MIN}
          max={ABSOLUTE_MAX}
          step={STEP}
          value={max}
          onChange={handleMaxChange}
          className="price-range-input"
          aria-label="Prix maximum"
        />
      </div>
      <div className="flex items-center justify-between text-xs font-medium text-muted">
        <span>{formatCurrency(min)}</span>
        <span>{formatCurrency(max)}{max >= ABSOLUTE_MAX ? "+" : ""}</span>
      </div>
    </div>
  );
}
