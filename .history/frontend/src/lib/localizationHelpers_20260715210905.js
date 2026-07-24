/**
 * Language-aware text resolution helper
 * Extracts the appropriate language version based on current i18n language
 * 
 * Handles three data formats:
 * 1. Object with fr/ar: { fr: "French", ar: "العربية" }
 * 2. JSON string: "{\"fr\": \"French\", \"ar\": \"العربية\"}"
 * 3. Plain string: "Text" (returns as-is)
 */
export function resolveLocalizedText(value, language = "fr") {
  if (!value) return "";

  // If it's already an object, extract the right language
  if (typeof value === "object") {
    return value[language] || value.fr || value.ar || Object.values(value)[0] || "";
  }

  // If it's a string, check if it's JSON
  if (typeof value === "string") {
    const trimmed = value.trim();
    // Try to parse as JSON if it looks like an object
    if (trimmed.startsWith("{")) {
      try {
        const parsed = JSON.parse(trimmed);
        if (parsed && typeof parsed === "object") {
          return parsed[language] || parsed.fr || parsed.ar || Object.values(parsed)[0] || "";
        }
      } catch (e) {
        // If JSON parsing fails, return the plain string
      }
    }
    return value;
  }

  return String(value);
}

/**
 * Get product name in the current language
 * @param {Object} product - The product object
 * @param {string} language - Current i18n language code (e.g., "fr", "ar")
 * @returns {string} Localized product name
 */
export function getProductName(product, language = "fr") {
  if (!product) return "";
  return resolveLocalizedText(product.name, language);
}

/**
 * Get product description in the current language
 * @param {Object} product - The product object
 * @param {string} language - Current i18n language code
 * @returns {string} Localized product description
 */
export function getProductDescription(product, language = "fr") {
  if (!product) return "";
  return resolveLocalizedText(product.description, language);
}

/**
 * Get category name in the current language
 * @param {Object} category - The category object
 * @param {string} language - Current i18n language code
 * @returns {string} Localized category name
 */
export function getCategoryName(category, language = "fr") {
  if (!category) return "";
  return resolveLocalizedText(category.name, language);
}
