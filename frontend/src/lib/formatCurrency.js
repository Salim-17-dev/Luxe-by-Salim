export function formatCurrency(amount, { withSymbol = true } = {}) {
  const value = Number(amount) || 0;
  const formatted = new Intl.NumberFormat("fr-FR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
    numberingSystem: "latn",
  }).format(value);

  return withSymbol ? `${formatted} MAD` : formatted;
}
