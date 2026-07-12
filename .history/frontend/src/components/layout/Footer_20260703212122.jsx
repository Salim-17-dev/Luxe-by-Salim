import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import SocialLinks from "./SocialLinks";
import NewsletterForm from "../home/NewsletterForm";

export default function Footer() {
  const { t } = useTranslation(["common", "home"]);

  return (
    <footer className="mt-20 border-t border-gray-mid/40 bg-[#F8F5EF]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div>
            <div className="flex items-center gap-2.5">
              <img src="/logo.png" alt="BELLA LUXE Logo" className="h-8 w-8 object-contain rounded-full shadow-[0_2px_8px_rgba(212,175,55,0.2)]" />
              <h3 className="font-display text-xl font-bold tracking-widest uppercase text-ink">
                BELLA 
                <span className="text-[#D4AF37]">LUXE</span>
              </h3>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-ink/70">{t("common:footer.about")}</p>
          </div>

          <div>
            <h4 className="mb-3 font-medium text-ink">{t("common:footer.quickLinks")}</h4>
            <ul className="space-y-2 text-sm text-ink/70">
              <li><Link to="/" className="hover:text-[#D4AF37] transition-colors">{t("common:nav.shop")}</Link></li>
              <li><Link to="/nouveautes" className="hover:text-[#D4AF37] transition-colors">{t("common:nav.newArrivals")}</Link></li>
              <li><Link to="/promotions" className="hover:text-[#D4AF37] transition-colors">{t("common:nav.promotions")}</Link></li>
              <li><Link to="/a-propos" className="hover:text-[#D4AF37] transition-colors">{t("common:nav.about")}</Link></li>
              <li><Link to="/contact" className="hover:text-[#D4AF37] transition-colors">{t("common:nav.contact")}</Link></li>
              <li><Link to="/favoris" className="hover:text-[#D4AF37] transition-colors">{t("common:nav.favorites")}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 font-medium text-ink">{t("common:footer.followUs")}</h4>
            <SocialLinks />
          </div>

          <div>
            <h4 className="mb-2 font-medium text-ink">{t("home:sections.newsletter")}</h4>
            <p className="mb-3 text-sm text-ink/70">{t("common:footer.newsletterText")}</p>
            <NewsletterForm compact />
          </div>
        </div>

        <div className="mt-10 border-t border-gray-mid/50 pt-6 text-center text-xs text-ink/60">
          © {new Date().getFullYear()} BELLA LUXE — {t("common:footer.rights")}
        </div>
      </div>
    </footer>
  );
}
