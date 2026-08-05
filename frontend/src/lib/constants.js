export const WHATSAPP_NUMBER = import.meta.env.VITE_WHATSAPP_NUMBER || "212702749209";

export const SOCIAL_LINKS = {
  instagram: import.meta.env.VITE_INSTAGRAM_URL || "https://www.instagram.com/luxebysalim.ma",
  facebook: import.meta.env.VITE_FACEBOOK_URL || "https://facebook.com/luxebysalim.ma",
  tiktok: import.meta.env.VITE_TIKTOK_URL || "https://tiktok.com/@luxebysalim.ma",
  whatsapp: `https://wa.me/${WHATSAPP_NUMBER}`,
};

export const PRODUCT_COLORS = {
  noir: "#1A1A1A",
  blanc: "#FFFFFF",
  beige: "#E8DCCF",
  rose: "#E8B4BC",
  dore: "#D4AF37",
  argent: "#C7C7C7",
};

export const PRODUCT_LABELS = ["nouveau", "tendance", "best_seller", "coup_de_coeur", "edition_limitee", "idee_cadeau"];

export const PRODUCT_LABEL_STYLES = {
  nouveau: "bg-[#D4AF37] text-black",
  tendance: "gradient-violet text-black",
  best_seller: "bg-ink text-white",
  coup_de_coeur: "bg-[#D4AF37]/20 text-[#8a6e1a]",
  edition_limitee: "bg-ink text-[#D4AF37]",
  idee_cadeau: "bg-[#f8f5ef] text-ink border border-[rgba(212,175,55,0.3)]",
};

export const DELIVERY_COURIERS = ["amana", "jibli", "aramex", "dhl", "other"];

export const ORDER_STATUSES = ["en_attente", "confirmee", "expediee", "livree", "annulee"];

export const ORDER_STATUS_COLORS = {
  en_attente: "bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
  confirmee: "bg-teal-50 text-teal-700 dark:bg-teal-900/30 dark:text-teal-300",
  expediee: "bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
  livree: "bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-300",
  annulee: "bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-300",
};
