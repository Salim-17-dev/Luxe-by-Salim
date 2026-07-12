import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "react-i18next";
import PriceRangeSlider from "./PriceRangeSlider";
import { PRODUCT_COLORS } from "../../lib/constants";

const AVAILABILITY_OPTIONS = ["in_stock", "low_stock", "out_of_stock"];

export default function StickyFilterBar({
  categories,
  filters,
  sort,
  searchInput,
  onSearchChange,
  onFilterChange,
  onSortChange,
  onReset,
  hasActiveFilters,
  totalResults,
}) {
  const { t } = useTranslation("shop");
  const [openPanel, setOpenPanel] = useState(null); // 'price' | 'color' | 'availability' | 'sort' | 'mobile'
  const barRef = useRef(null);

  // Close panel on outside click
  useEffect(() => {
    function handleClick(e) {
      if (barRef.current && !barRef.current.contains(e.target)) {
        setOpenPanel(null);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  function toggle(panel) {
    setOpenPanel((prev) => (prev === panel ? null : panel));
  }

  const activeColorHex = filters.color ? PRODUCT_COLORS[filters.color] : null;

  const pillBase =
    "flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-medium transition-all duration-200 cursor-pointer select-none whitespace-nowrap";
  const pillActive = "border-violet bg-violet text-white shadow-[0_4px_12px_rgba(124, 58, 237,0.3)]";
  const pillIdle = "border-gray-mid bg-white/80 text-ink hover:border-violet hover:text-violet backdrop-blur";

  const sortLabels = {
    newest: t("sort.newest"),
    best_selling: t("sort.bestSelling"),
    popularity: t("sort.popularity"),
    price_asc: t("sort.priceAsc"),
    price_desc: t("sort.priceDesc"),
  };

  return (
    <div
      ref={barRef}
      className="sticky top-16 z-40 -mx-4 sm:-mx-6 lg:-mx-8"
    >
      {/* Main bar */}
      <div className="glass-panel border-b border-gray-mid/30 px-4 py-3 shadow-[0_4px_24px_rgba(124, 58, 237,0.08)] sm:px-6 lg:px-8">
        {/* Desktop layout */}
        <div className="hidden items-center gap-2 md:flex">
          {/* Search */}
          <div className="relative shrink-0 w-48 lg:w-64">
            <SearchIcon className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted pointer-events-none" />
            <input
              value={searchInput}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t("searchPlaceholder")}
              className="w-full rounded-full border border-gray-mid bg-white/80 py-2 ps-9 pe-4 text-sm focus:border-[#D4AF37] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/20 backdrop-blur"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                className="absolute end-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink"
              >
                ✕
              </button>
            )}
          </div>

          <div className="h-5 w-px bg-gray-mid/60" />

          {/* Categories */}
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
            <button
              type="button"
              onClick={() => onFilterChange({ ...filters, category_id: null })}
              className={`${pillBase} ${!filters.category_id ? pillActive : pillIdle}`}
            >
              {t("filters.allCategories")}
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => onFilterChange({ ...filters, category_id: String(cat.id) === String(filters.category_id) ? null : cat.id })}
                className={`${pillBase} ${String(filters.category_id) === String(cat.id) ? pillActive : pillIdle}`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div className="h-5 w-px bg-gray-mid/60" />

          {/* Price */}
          <button
            type="button"
            onClick={() => toggle("price")}
            className={`${pillBase} ${filters.min_price || filters.max_price ? pillActive : pillIdle} ${openPanel === "price" ? "ring-2 ring-violet/30" : ""}`}
          >
            <PriceIcon className="h-3.5 w-3.5" />
            {t("filters.price")}
            {(filters.min_price || filters.max_price) && <span className="ms-0.5 h-1.5 w-1.5 rounded-full bg-current" />}
            <ChevronIcon open={openPanel === "price"} />
          </button>

          {/* Color */}
          <button
            type="button"
            onClick={() => toggle("color")}
            className={`${pillBase} ${filters.color ? pillActive : pillIdle} ${openPanel === "color" ? "ring-2 ring-violet/30" : ""}`}
          >
            {activeColorHex ? (
              <span className="h-3.5 w-3.5 rounded-full border border-white/50 shadow-sm" style={{ backgroundColor: activeColorHex }} />
            ) : (
              <ColorIcon className="h-3.5 w-3.5" />
            )}
            {t("filters.color")}
            <ChevronIcon open={openPanel === "color"} />
          </button>

          {/* Availability */}
          <button
            type="button"
            onClick={() => toggle("availability")}
            className={`${pillBase} ${filters.availability ? pillActive : pillIdle} ${openPanel === "availability" ? "ring-2 ring-violet/30" : ""}`}
          >
            <StockIcon className="h-3.5 w-3.5" />
            {t("filters.availability")}
            <ChevronIcon open={openPanel === "availability"} />
          </button>

          <div className="ms-auto flex items-center gap-2">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={onReset}
                className="rounded-full px-3 py-2 text-xs font-medium text-violet hover:bg-violet/10 transition-colors"
              >
                {t("filters.reset")}
              </button>
            )}

            {/* Sort */}
            <button
              type="button"
              onClick={() => toggle("sort")}
              className={`${pillBase} ${pillIdle} ${openPanel === "sort" ? "ring-2 ring-violet/30" : ""}`}
            >
              <SortIcon className="h-3.5 w-3.5" />
              {sortLabels[sort]}
              <ChevronIcon open={openPanel === "sort"} />
            </button>
          </div>
        </div>

        {/* Mobile layout */}
        <div className="flex items-center gap-2 md:hidden">
          <div className="relative flex-1">
            <SearchIcon className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted pointer-events-none" />
            <input
              value={searchInput}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t("searchPlaceholder")}
              className="w-full rounded-full border border-gray-mid bg-white/80 py-2 ps-9 pe-4 text-sm focus:border-violet focus:outline-none backdrop-blur"
            />
            {searchInput && (
              <button type="button" onClick={() => onSearchChange("")} className="absolute end-3 top-1/2 -translate-y-1/2 text-muted">✕</button>
            )}
          </div>
          <button
            type="button"
            onClick={() => toggle("mobile")}
            className={`${pillBase} shrink-0 ${hasActiveFilters ? pillActive : pillIdle}`}
          >
            <FilterIcon className="h-4 w-4" />
            {t("filters.title")}
            {hasActiveFilters && <span className="ms-0.5 h-1.5 w-1.5 rounded-full bg-current" />}
          </button>
          <button
            type="button"
            onClick={() => toggle("mobile")}
            className={`${pillBase} shrink-0 ${pillIdle}`}
          >
            <SortIcon className="h-4 w-4" />
          </button>
        </div>

        {totalResults !== null && (
          <p className="mt-2 text-xs text-muted md:hidden">
            {t("results.count", { count: totalResults })}
          </p>
        )}
      </div>

      {/* Dropdown panels — desktop only */}
      <AnimatePresence>
        {openPanel && openPanel !== "mobile" && (
          <motion.div
            key={openPanel}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="absolute inset-x-0 hidden glass-panel border-b border-gray-mid/30 px-4 py-4 shadow-[0_8px_32px_rgba(124, 58, 237,0.12)] md:block sm:px-6 lg:px-8"
          >
            {openPanel === "price" && (
              <div className="mx-auto max-w-xs">
                <p className="mb-3 text-sm font-medium text-ink">{t("filters.price")}</p>
                <PriceRangeSlider
                  minValue={filters.min_price ? Number(filters.min_price) : null}
                  maxValue={filters.max_price ? Number(filters.max_price) : null}
                  onChange={({ min, max }) => onFilterChange({ ...filters, min_price: min, max_price: max })}
                />
              </div>
            )}

            {openPanel === "color" && (
              <div>
                <p className="mb-3 text-sm font-medium text-ink">{t("filters.color")}</p>
                <div className="flex flex-wrap gap-3">
                  {Object.entries(PRODUCT_COLORS).map(([key, hex]) => {
                    const isSelected = filters.color === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        title={t(`colors.${key}`)}
                        onClick={() => { onFilterChange({ ...filters, color: isSelected ? null : key }); setOpenPanel(null); }}
                        className={`flex h-9 w-9 items-center justify-center rounded-full border-2 transition-all duration-200 ${isSelected ? "scale-110 border-violet ring-2 ring-violet ring-offset-2" : "border-gray-mid hover:scale-105 hover:border-violet"}`}
                        style={{ backgroundColor: hex }}
                      >
                        {isSelected && <span className={`text-xs ${key === "blanc" || key === "argent" ? "text-ink" : "text-white"}`}>✓</span>}
                      </button>
                    );
                  })}
                  {filters.color && (
                    <button type="button" onClick={() => { onFilterChange({ ...filters, color: null }); setOpenPanel(null); }} className="rounded-full border border-gray-mid px-3 py-1 text-xs text-muted hover:border-violet hover:text-violet">
                      {t("filters.reset")}
                    </button>
                  )}
                </div>
              </div>
            )}

            {openPanel === "availability" && (
              <div>
                <p className="mb-3 text-sm font-medium text-ink">{t("filters.availability")}</p>
                <div className="flex flex-wrap gap-2">
                  {AVAILABILITY_OPTIONS.map((opt) => {
                    const isSelected = filters.availability === opt;
                    const label = opt === "in_stock" ? t("filters.inStock") : opt === "low_stock" ? t("filters.lowStock") : t("filters.outOfStock");
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => { onFilterChange({ ...filters, availability: isSelected ? null : opt }); setOpenPanel(null); }}
                        className={`${pillBase} ${isSelected ? pillActive : pillIdle}`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {openPanel === "sort" && (
              <div>
                <p className="mb-3 text-sm font-medium text-ink">{t("sort.label")}</p>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(sortLabels).map(([value, label]) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => { onSortChange(value); setOpenPanel(null); }}
                      className={`${pillBase} ${sort === value ? pillActive : pillIdle}`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile full filter panel */}
      <AnimatePresence>
        {openPanel === "mobile" && (
          <>
            <motion.div
              className="fixed inset-0 z-50 bg-black/40 md:hidden"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setOpenPanel(null)}
            />
            <motion.div
              className="fixed inset-x-0 top-0 z-50 max-h-[85vh] overflow-y-auto rounded-b-[28px] bg-white p-5 shadow-2xl md:hidden"
              initial={{ y: "-100%" }} animate={{ y: 0 }} exit={{ y: "-100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
            >
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold text-ink">{t("filters.filterProducts")}</h2>
                <button type="button" onClick={() => setOpenPanel(null)} className="flex h-8 w-8 items-center justify-center rounded-full text-ink hover:bg-gray-light">✕</button>
              </div>

              {/* Categories */}
              <div className="mb-5">
                <p className="mb-2.5 text-sm font-medium text-ink">{t("filters.category")}</p>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => onFilterChange({ ...filters, category_id: null })} className={`${pillBase} text-xs ${!filters.category_id ? pillActive : pillIdle}`}>{t("filters.allCategories")}</button>
                  {categories.map((cat) => (
                    <button key={cat.id} type="button" onClick={() => onFilterChange({ ...filters, category_id: String(cat.id) === String(filters.category_id) ? null : cat.id })} className={`${pillBase} text-xs ${String(filters.category_id) === String(cat.id) ? pillActive : pillIdle}`}>{cat.name}</button>
                  ))}
                </div>
              </div>

              {/* Price */}
              <div className="mb-5">
                <p className="mb-3 text-sm font-medium text-ink">{t("filters.price")}</p>
                <PriceRangeSlider
                  minValue={filters.min_price ? Number(filters.min_price) : null}
                  maxValue={filters.max_price ? Number(filters.max_price) : null}
                  onChange={({ min, max }) => onFilterChange({ ...filters, min_price: min, max_price: max })}
                />
              </div>

              {/* Color */}
              <div className="mb-5">
                <p className="mb-2.5 text-sm font-medium text-ink">{t("filters.color")}</p>
                <div className="flex flex-wrap gap-3">
                  {Object.entries(PRODUCT_COLORS).map(([key, hex]) => {
                    const isSelected = filters.color === key;
                    return (
                      <button key={key} type="button" title={t(`colors.${key}`)} onClick={() => onFilterChange({ ...filters, color: isSelected ? null : key })}
                        className={`flex h-9 w-9 items-center justify-center rounded-full border-2 transition-all ${isSelected ? "scale-110 border-violet ring-2 ring-violet ring-offset-2" : "border-gray-mid"}`}
                        style={{ backgroundColor: hex }}>
                        {isSelected && <span className={`text-xs ${key === "blanc" || key === "argent" ? "text-ink" : "text-white"}`}>✓</span>}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Availability */}
              <div className="mb-5">
                <p className="mb-2.5 text-sm font-medium text-ink">{t("filters.availability")}</p>
                <div className="flex flex-wrap gap-2">
                  {AVAILABILITY_OPTIONS.map((opt) => {
                    const isSelected = filters.availability === opt;
                    const label = opt === "in_stock" ? t("filters.inStock") : opt === "low_stock" ? t("filters.lowStock") : t("filters.outOfStock");
                    return (
                      <button key={opt} type="button" onClick={() => onFilterChange({ ...filters, availability: isSelected ? null : opt })} className={`${pillBase} text-xs ${isSelected ? pillActive : pillIdle}`}>{label}</button>
                    );
                  })}
                </div>
              </div>

              {/* Sort */}
              <div className="mb-5">
                <p className="mb-2.5 text-sm font-medium text-ink">{t("sort.label")}</p>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(sortLabels).map(([value, label]) => (
                    <button key={value} type="button" onClick={() => onSortChange(value)} className={`${pillBase} text-xs ${sort === value ? pillActive : pillIdle}`}>{label}</button>
                  ))}
                </div>
              </div>

              <div className="flex gap-3">
                {hasActiveFilters && (
                  <button type="button" onClick={() => { onReset(); setOpenPanel(null); }} className="flex-1 rounded-full border border-gray-mid py-2.5 text-sm font-medium text-ink hover:border-violet hover:text-violet transition-colors">
                    {t("filters.reset")}
                  </button>
                )}
                <button type="button" onClick={() => setOpenPanel(null)} className="flex-1 rounded-full gradient-violet py-2.5 text-sm font-medium text-white shadow-[0_4px_12px_rgba(124, 58, 237,0.3)]">
                  {t("filters.apply")}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

function ChevronIcon({ open }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={`h-3 w-3 transition-transform duration-200 ${open ? "rotate-180" : ""}`}>
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}
function SearchIcon({ className }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" /></svg>;
}
function FilterIcon({ className }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><path d="M22 3H2l8 9.46V19l4 2v-8.54L22 3z" /></svg>;
}
function SortIcon({ className }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><path d="M3 6h18M7 12h10M11 18h2" /></svg>;
}
function PriceIcon({ className }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><circle cx="12" cy="12" r="10" /><path d="M12 6v12M9 9h4.5a1.5 1.5 0 0 1 0 3H10a1.5 1.5 0 0 0 0 3H15" /></svg>;
}
function ColorIcon({ className }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><circle cx="12" cy="12" r="10" /><path d="M12 2a10 10 0 0 1 0 20" fill="currentColor" opacity=".2" /></svg>;
}
function StockIcon({ className }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><path d="M20 7H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" /></svg>;
}
