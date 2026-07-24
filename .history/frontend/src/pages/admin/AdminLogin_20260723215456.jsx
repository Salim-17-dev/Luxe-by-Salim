import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAdminAuthStore } from "../../features/auth/adminAuthStore";
import { SUPPORTED_LANGUAGES } from "../../i18n";

export default function AdminLogin() {
  const { t, i18n } = useTranslation(["admin", "common"]);
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isAuthenticated } = useAdminAuthStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isRtl = i18n.language === "ar";

  if (isAuthenticated) {
    return <Navigate to={location.state?.from?.pathname || "/admin"} replace />;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");
    try {
      await login(email, password);
      navigate(location.state?.from?.pathname || "/admin", { replace: true });
    } catch (err) {
      setError(err?.message || t("admin:login.error"));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div
      dir={isRtl ? "rtl" : "ltr"}
      className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 py-12"
      style={{ backgroundColor: "#FAFAF8" }}
    >
      {/* ─── Décor de fond ─── */}
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <svg className="absolute -left-16 -top-16 h-80 w-80 opacity-[0.06]" viewBox="0 0 320 320" fill="none">
          <circle cx="160" cy="160" r="155" stroke="#D4AF37" strokeWidth="1" />
          <circle cx="160" cy="160" r="120" stroke="#D4AF37" strokeWidth="0.5" />
          <circle cx="160" cy="160" r="85"  stroke="#D4AF37" strokeWidth="0.5" />
          <line x1="5" y1="160" x2="315" y2="160" stroke="#D4AF37" strokeWidth="0.5" />
          <line x1="160" y1="5"   x2="160" y2="315" stroke="#D4AF37" strokeWidth="0.5" />
        </svg>
        <svg className="absolute -bottom-16 -right-16 h-80 w-80 opacity-[0.06]" viewBox="0 0 320 320" fill="none">
          <circle cx="160" cy="160" r="155" stroke="#D4AF37" strokeWidth="1" />
          <circle cx="160" cy="160" r="120" stroke="#D4AF37" strokeWidth="0.5" />
          <circle cx="160" cy="160" r="85"  stroke="#D4AF37" strokeWidth="0.5" />
          <line x1="5" y1="160" x2="315" y2="160" stroke="#D4AF37" strokeWidth="0.5" />
          <line x1="160" y1="5"   x2="160" y2="315" stroke="#D4AF37" strokeWidth="0.5" />
        </svg>
      </div>

      {/* ─── Sélecteur de langue ─── */}
      <div className="absolute right-6 top-6 z-10">
        <div
          className="flex items-center gap-1 rounded-full border p-1 text-xs"
          style={{ borderColor: "rgba(212,175,55,0.35)", backgroundColor: "rgba(255,255,255,0.85)" }}
        >
          {SUPPORTED_LANGUAGES.map((lng) => (
            <button
              key={lng}
              type="button"
              onClick={() => i18n.changeLanguage(lng)}
              className="rounded-full px-3 py-1 font-semibold transition-all duration-200"
              style={
                i18n.language === lng
                  ? { backgroundColor: "#D4AF37", color: "#000000" }
                  : { color: "#6b6b6b" }
              }
            >
              {lng === "fr" ? "FR" : "AR"}
            </button>
          ))}
        </div>
      </div>

      {/* ─── Logo Bella Check (SVG haute qualité) ─── */}
      <div className="relative z-10 mb-8 flex flex-col items-center">
        <div className="mb-5 flex items-center justify-center">
          <img
            src="/logo.jpeg"
            alt="Bella Check"
            width={140}
            height={140}
            style={{
              objectFit: "contain",
              borderRadius: "50%",
              filter: "drop-shadow(0 6px 20px rgba(212,175,55,0.35)) drop-shadow(0 2px 8px rgba(0,0,0,0.18))",
            }}
            onError={(e) => {
              e.currentTarget.style.display = "none";
              document.getElementById("bc-monogram-fallback").style.display = "flex";
            }}
          />
          {/* Monogramme de secours si SVG absent */}
          <div
            id="bc-monogram-fallback"
            style={{
              display: "none",
              alignItems: "center",
              justifyContent: "center",
              width: 140,
              height: 140,
              borderRadius: "50%",
              background: "radial-gradient(circle at 40% 35%, #2C5045, #0F2820)",
              border: "3px solid #D4AF37",
              boxShadow: "0 8px 32px rgba(212,175,55,0.3)",
            }}
          >
            <span style={{ color: "#D4AF37", fontSize: 36, fontWeight: 700, fontFamily: "Georgia, serif", letterSpacing: 3 }}>
              BC
            </span>
          </div>
        </div>

        {/* Séparateur doré */}
        <div className="mt-1 flex items-center gap-3">
          <div className="h-px w-12" style={{ backgroundColor: "rgba(212,175,55,0.45)" }} />
          <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
            <rect x="4" y="0.5" width="5" height="5" rx="0.4" transform="rotate(45 4 4)" fill="#D4AF37" fillOpacity="0.8" />
          </svg>
          <div className="h-px w-12" style={{ backgroundColor: "rgba(212,175,55,0.45)" }} />
        </div>
      </div>

      {/* ─── Carte de connexion ─── */}
      <div
        className="relative z-10 w-full max-w-md rounded-2xl bg-white px-8 py-10 sm:px-10"
        style={{
          border: "1px solid rgba(212,175,55,0.18)",
          boxShadow: "0 4px 6px rgba(0,0,0,0.02), 0 20px 60px rgba(0,0,0,0.07)",
        }}
      >
        {/* En-tête */}
        <div className="mb-8 text-center">
          <h1
            className="text-2xl font-semibold tracking-wide"
            style={{ color: "#1A2E2A", fontFamily: "var(--font-display, Georgia, serif)" }}
          >
            {t("admin:login.welcome")}
          </h1>

          <div className="my-4 flex items-center gap-4">
            <div className="h-px flex-1" style={{ backgroundColor: "rgba(212,175,55,0.3)" }} />
            <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
              <rect x="4" y="0.5" width="5" height="5" rx="0.4" transform="rotate(45 4 4)" fill="#D4AF37" fillOpacity="0.7" />
            </svg>
            <div className="h-px flex-1" style={{ backgroundColor: "rgba(212,175,55,0.3)" }} />
          </div>

          <p className="text-sm" style={{ color: "#8a8a8a" }}>
            {t("admin:login.subtitle")}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Email */}
          <div>
            <label
              className="mb-2 block text-xs font-semibold uppercase tracking-widest"
              style={{ color: "#1A2E2A" }}
            >
              {t("admin:login.email")}
            </label>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t("admin:login.emailPlaceholder")}
              className="w-full rounded-xl px-4 py-3 text-sm outline-none transition-all duration-200"
              style={{ backgroundColor: "#F8F8F8", border: "1px solid #E5E7EB", color: "#111827" }}
              onFocus={(e) => {
                e.currentTarget.style.border = "1px solid #D4AF37";
                e.currentTarget.style.boxShadow = "0 0 0 3px rgba(212,175,55,0.12)";
              }}
              onBlur={(e) => {
                e.currentTarget.style.border = "1px solid #E5E7EB";
                e.currentTarget.style.boxShadow = "none";
              }}
            />
          </div>

          {/* Mot de passe */}
          <div>
            <label
              className="mb-2 block text-xs font-semibold uppercase tracking-widest"
              style={{ color: "#1A2E2A" }}
            >
              {t("admin:login.password")}
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl px-4 py-3 pe-12 text-sm outline-none transition-all duration-200"
                style={{ backgroundColor: "#F8F8F8", border: "1px solid #E5E7EB", color: "#111827" }}
                onFocus={(e) => {
                  e.currentTarget.style.border = "1px solid #D4AF37";
                  e.currentTarget.style.boxShadow = "0 0 0 3px rgba(212,175,55,0.12)";
                }}
                onBlur={(e) => {
                  e.currentTarget.style.border = "1px solid #E5E7EB";
                  e.currentTarget.style.boxShadow = "none";
                }}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute end-3 top-1/2 -translate-y-1/2 rounded-md p-1 transition-opacity hover:opacity-70"
                style={{ color: "#9a8a6a" }}
                tabIndex={-1}
                aria-label={showPassword ? t("admin:login.hidePassword") : t("admin:login.showPassword")}
              >
                {showPassword ? (
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                    <line x1="1" y1="1" x2="23" y2="23" />
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {/* Message d'erreur */}
          {error && (
            <div
              className="flex items-center gap-2 rounded-xl px-4 py-3 text-sm"
              style={{ backgroundColor: "rgba(220,38,38,0.06)", border: "1px solid rgba(220,38,38,0.2)", color: "#dc2626" }}
              role="alert"
            >
              <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              {error}
            </div>
          )}

          {/* Bouton Se connecter */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-sm font-semibold uppercase tracking-widest transition-all duration-300 disabled:pointer-events-none disabled:opacity-60"
            style={{ backgroundColor: "#D4AF37", color: "#000000", boxShadow: "0 4px 20px rgba(212,175,55,0.35)" }}
            onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = "#b8962e"; e.currentTarget.style.boxShadow = "0 6px 24px rgba(212,175,55,0.45)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "#D4AF37"; e.currentTarget.style.boxShadow = "0 4px 20px rgba(212,175,55,0.35)"; }}
          >
            {isSubmitting && (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-black border-t-transparent" />
            )}
            {t("admin:login.submit")}
          </button>

          {/* Retour à la boutique */}
          <Link
            to="/"
            className="flex w-full items-center justify-center gap-1.5 rounded-full border py-3 text-sm font-medium tracking-wide transition-all duration-200"
            style={{ borderColor: "rgba(212,175,55,0.3)", color: "#6b6b6b", backgroundColor: "transparent" }}
            onMouseEnter={(e) => { e.currentTarget.style.borderColor = "#D4AF37"; e.currentTarget.style.color = "#000000"; }}
            onMouseLeave={(e) => { e.currentTarget.style.borderColor = "rgba(212,175,55,0.3)"; e.currentTarget.style.color = "#6b6b6b"; }}
          >
            {isRtl ? (
              <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            ) : (
              <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="15 18 9 12 15 6" />
              </svg>
            )}
            {t("admin:login.backToShop")}
          </Link>
        </form>
      </div>

      {/* ─── Pied de page ─── */}
      <p className="relative z-10 mt-8 text-center text-xs" style={{ color: "rgba(0,0,0,0.3)" }}>
        © {new Date().getFullYear()} Bella Check — {t("admin:login.copyright")}
      </p>
    </div>
  );
}
