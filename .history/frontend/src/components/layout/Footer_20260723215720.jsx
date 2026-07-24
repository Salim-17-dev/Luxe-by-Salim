import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import SocialLinks from "./SocialLinks";
import NewsletterForm from "../home/NewsletterForm";

export default function Footer() {
  const { t } = useTranslation(["common", "home"]);

  return (
    <footer
      className="mt-20"
      style={{ backgroundColor: "#F8F5EF", borderTop: "1px solid rgba(212,175,55,0.2)" }}
    >
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">

        {/* Top gold rule */}
        <div className="mb-10 flex items-center gap-4">
          <div className="h-px flex-1" style={{ backgroundColor: "rgba(212,175,55,0.2)" }} />
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
            <rect x="5" y="0.5" width="6.36" height="6.36" rx="0.5" transform="rotate(45 5 5)" fill="#D4AF37" fillOpacity="0.5" />
          </svg>
          <div className="h-px flex-1" style={{ backgroundColor: "rgba(212,175,55,0.2)" }} />
        </div>

        <div className="grid gap-10 sm:grid-cols-2 md:grid-cols-4">
          {/* Brand */}
          <div>
            <div className="mb-4 flex items-center gap-2.5">
              <div
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
                // style={{ backgroundColor: "#000", border: "1px solid rgba(212,175,55,0.4)" }}
              >
                <img
                  src="/logo.jpeg"
                  alt="Bella Check"
                  className="h-8 w-8 object-contain rounded-full shadow-[0_2px_8px_rgba(212,175,55,0.2)]"
                  onError={(e) => { e.currentTarget.style.display = "none"; }}
                />
              </div>
              <span className="font-display text-lg font-bold tracking-widest uppercase text-ink">
                Bella <span style={{ color: "#D4AF37" }}>Check</span>
              </span>
            </div>
            <p className="text-sm leading-relaxed text-ink/60">{t("common:footer.about")}</p>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="mb-4 text-xs font-semibold uppercase tracking-widest text-ink/40">
              {t("common:footer.quickLinks")}
            </h4>
            <ul className="space-y-2.5 text-sm">
              {[
                { to: "/", label: t("common:nav.shop") },
                { to: "/nouveautes", label: t("common:nav.newArrivals") },
                { to: "/promotions", label: t("common:nav.promotions") },
                { to: "/a-propos", label: t("common:nav.about") },
                { to: "/contact", label: t("common:nav.contact") },
                { to: "/favoris", label: t("common:nav.favorites") },
              ].map(({ to, label }) => (
                <li key={to}>
                  <Link
                    to={to}
                    className="text-ink/60 transition-colors duration-200"
                    onMouseEnter={(e) => { e.currentTarget.style.color = "#D4AF37"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.color = ""; }}
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Social */}
          <div>
            <h4 className="mb-4 text-xs font-semibold uppercase tracking-widest text-ink/40">
              {t("common:footer.followUs")}
            </h4>
            <SocialLinks />
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="mb-4 text-xs font-semibold uppercase tracking-widest text-ink/40">
              {t("home:sections.newsletter")}
            </h4>
            <p className="mb-3 text-sm text-ink/60">{t("common:footer.newsletterText")}</p>
            <NewsletterForm compact />
          </div>
        </div>

        {/* Bottom bar */}
        <div
          className="mt-10 pt-6 text-center text-xs text-ink/40"
          style={{ borderTop: "1px solid rgba(212,175,55,0.15)" }}
        >
          © {new Date().getFullYear()} Bella Check — {t("common:footer.rights")}
        </div>
      </div>
    </footer>
  );
}
