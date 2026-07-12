import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";

import frCommon from "../locales/fr/common.json";
import frHome from "../locales/fr/home.json";
import frShop from "../locales/fr/shop.json";
import frProduct from "../locales/fr/product.json";
import frCart from "../locales/fr/cart.json";
import frCheckout from "../locales/fr/checkout.json";
import frContact from "../locales/fr/contact.json";
import frAbout from "../locales/fr/about.json";
import frAdmin from "../locales/fr/admin.json";

import arCommon from "../locales/ar/common.json";
import arHome from "../locales/ar/home.json";
import arShop from "../locales/ar/shop.json";
import arProduct from "../locales/ar/product.json";
import arCart from "../locales/ar/cart.json";
import arCheckout from "../locales/ar/checkout.json";
import arContact from "../locales/ar/contact.json";
import arAbout from "../locales/ar/about.json";
import arAdmin from "../locales/ar/admin.json";

export const SUPPORTED_LANGUAGES = ["fr", "ar"];
export const DEFAULT_LANGUAGE = "fr";

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      fr: {
        common: frCommon,
        home: frHome,
        shop: frShop,
        product: frProduct,
        cart: frCart,
        checkout: frCheckout,
        contact: frContact,
        about: frAbout,
        admin: frAdmin,
      },
      ar: {
        common: arCommon,
        home: arHome,
        shop: arShop,
        product: arProduct,
        cart: arCart,
        checkout: arCheckout,
        contact: arContact,
        about: arAbout,
        admin: arAdmin,
      },
    },
    fallbackLng: DEFAULT_LANGUAGE,
    supportedLngs: SUPPORTED_LANGUAGES,
    ns: ["common", "home", "shop", "product", "cart", "checkout", "contact", "about", "admin"],
    defaultNS: "common",
    interpolation: { escapeValue: false },
    detection: {
      order: ["localStorage", "navigator"],
      lookupLocalStorage: "bella-language",
      caches: ["localStorage"],
    },
  });

export function isRtl(language) {
  return language?.startsWith("ar");
}

export default i18n;
