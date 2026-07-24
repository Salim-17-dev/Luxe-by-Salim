/**
 * Language-aware text resolution helper
 * New schema uses flat columns: name_fr, name_ar, description_fr, description_ar
 *
 * Kept for compatibility with legacy data / categories that still use {fr, ar} objects.
 */
export function resolveLocalizedText(value, language = "fr") {
  if (!value) return "";

  // If it's already an object with fr/ar keys, extract the right language
  if (typeof value === "object") {
    return value[language] || value.fr || value.ar || Object.values(value)[0] || "";
  }

  // If it's a string, check if it's JSON
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (trimmed.startsWith("{")) {
      try {
        const parsed = JSON.parse(trimmed);
        if (parsed && typeof parsed === "object") {
          return parsed[language] || parsed.fr || parsed.ar || Object.values(parsed)[0] || "";
        }
      } catch (e) {
        // fall through to plain string
      }
    }
    return value;
  }

  return String(value);
}

/**
 * Get product name in the current language.
 * Reads from flat DB columns: name_fr / name_ar.
 * @param {Object} product - The product object
 * @param {string} language - Current i18n language code (e.g., "fr", "ar")
 * @returns {string} Localized product name
 */
export function getProductName(product, language = "fr") {
  if (!product) return "";

  const legacyName =
    typeof product.name === "object" && product.name !== null
      ? product.name?.fr || product.name?.ar || ""
      : product.name || "";

  if (language === "ar") {
    return product.name_ar || product.name_fr || legacyName || "";
  }
  return product.name_fr || product.name_ar || legacyName || "";
}

/**
 * Get product description in the current language.
 * Reads from flat DB columns: description_fr / description_ar.
 * @param {Object} product - The product object
 * @param {string} language - Current i18n language code
 * @returns {string} Localized product description
 */
export function getProductDescription(product, language = "fr") {
  if (!product) return "";

  const legacyDescription =
    typeof product.description === "object" && product.description !== null
      ? product.description?.fr || product.description?.ar || ""
      : product.description || "";

  if (language === "ar") {
    return product.description_ar || product.description_fr || legacyDescription || "";
  }
  return product.description_fr || product.description_ar || legacyDescription || "";
}

/**
 * Get category name in the current language
 * Categories still use the {fr, ar} object format or flat name_fr/name_ar.
 * @param {Object} category - The category object
 * @param {string} language - Current i18n language code
 * @returns {string} Localized category name
 */
export function getCategoryName(category, language = "fr") {
  if (!category) return "";
  // Support both flat fields and legacy {fr, ar} object
  if (category.name_fr || category.name_ar) {
    return language === "ar"
      ? category.name_ar || category.name_fr || ""
      : category.name_fr || category.name_ar || "";
  }
  return resolveLocalizedText(category.name, language);
}
