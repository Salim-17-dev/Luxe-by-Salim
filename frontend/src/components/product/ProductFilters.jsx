import { useTranslation } from "react-i18next";
import Select from "../ui/Select";
import Button from "../ui/Button";
import PriceRangeSlider from "./PriceRangeSlider";
import { PRODUCT_COLORS } from "../../lib/constants";

const AVAILABILITY_OPTIONS = ["in_stock", "low_stock", "out_of_stock"];

export default function ProductFilters({ categories, filters, onChange, onReset }) {
  const { t } = useTranslation("shop");

  return (
    <div className="glass-panel rounded-[22px] p-5 shadow-[0_8px_32px_rgba(212,175,55,0.08)]">
      <h3 className="mb-5 font-display text-lg font-semibold text-ink">{t("filters.title")}</h3>

      <div className="mb-6">
        <Select
          label={t("filters.category")}
          value={filters.category_id || ""}
          onChange={(e) => onChange({ ...filters, category_id: e.target.value || null })}
        >
          <option value="">{t("filters.allCategories")}</option>
          {categories.map((cat) => (
            <optgroup key={cat.id} label={cat.name}>
              <option value={cat.id}>{cat.name}</option>
              {cat.children?.map((child) => (
                <option key={child.id} value={child.id}>
                  {child.name}
                </option>
              ))}
            </optgroup>
          ))}
        </Select>
      </div>

      <div className="mb-6">
        <p className="mb-3 text-sm font-medium text-ink">{t("filters.price")}</p>
        <PriceRangeSlider
          minValue={filters.min_price ? Number(filters.min_price) : null}
          maxValue={filters.max_price ? Number(filters.max_price) : null}
          onChange={({ min, max }) => onChange({ ...filters, min_price: min, max_price: max })}
        />
      </div>

      <div className="mb-6">
        <p className="mb-2.5 text-sm font-medium text-ink">{t("filters.color")}</p>
        <div className="flex flex-wrap gap-2.5">
          {Object.entries(PRODUCT_COLORS).map(([key, hex]) => {
            const isSelected = filters.color === key;
            return (
              <button
                key={key}
                type="button"
                title={t(`colors.${key}`)}
                onClick={() => onChange({ ...filters, color: isSelected ? null : key })}
                className={`flex h-9 w-9 items-center justify-center rounded-full border transition-all duration-200 ${
                  isSelected ? "scale-110 ring-2 ring-[#D4AF37] ring-offset-2" : "border-gray-mid hover:scale-105"
                }`}
                style={{ backgroundColor: hex }}
              >
                {isSelected && (
                  <span className={`text-xs ${key === "blanc" || key === "argent" ? "text-ink" : "text-white"}`}>✓</span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mb-6">
        <p className="mb-2.5 text-sm font-medium text-ink">{t("filters.availability")}</p>
        <div className="flex flex-col gap-2.5">
          {AVAILABILITY_OPTIONS.map((option) => {
            const isSelected = filters.availability === option;
            return (
              <label
                key={option}
                className="flex cursor-pointer items-center gap-2.5 text-sm text-ink transition-colors hover:text-[#D4AF37]"
              >
                <input
                  type="checkbox"
                  className="luxury-checkbox"
                  checked={isSelected}
                  onChange={() => onChange({ ...filters, availability: isSelected ? null : option })}
                />
                {t(`filters.${option === "in_stock" ? "inStock" : option === "low_stock" ? "lowStock" : "outOfStock"}`)}
              </label>
            );
          })}
        </div>
      </div>

      <Button variant="secondary" size="sm" className="w-full" onClick={onReset}>
        {t("filters.reset")}
      </Button>
    </div>
  );
}
