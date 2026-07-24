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
      setError(err?.message || t("login.error"));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div
      className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 py-12"
      style={{ backgroundColor: "#FFFFFF" }}
    >
      {/* Decorative background elements */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        {/* Top-left corner ornament */}
        <svg
          className="absolute -left-16 -top-16 h-80 w-80 opacity-[0.07]"
          viewBox="0 0 320 320"
          fill="none"
        >
          <circle cx="160" cy="160" r="155" stroke="#D4AF37" strokeWidth="1" />
          <circle cx="160" cy="160" r="120" stroke="#D4AF37" strokeWidth="0.5" />
          <circle cx="160" cy="160" r="85" stroke="#D4AF37" strokeWidth="0.5" />
          <line x1="5" y1="160" x2="315" y2="160" stroke="#D4AF37" strokeWidth="0.5" />
          <line x1="160" y1="5" x2="160" y2="315" stroke="#D4AF37" strokeWidth="0.5" />
        </svg>
        {/* Bottom-right corner ornament */}
        <svg
          className="absolute -bottom-16 -right-16 h-80 w-80 opacity-[0.07]"
          viewBox="0 0 320 320"
          fill="none"
        >
          <circle cx="160" cy="160" r="155" stroke="#D4AF37" strokeWidth="1" />
          <circle cx="160" cy="160" r="120" stroke="#D4AF37" strokeWidth="0.5" />
          <circle cx="160" cy="160" r="85" stroke="#D4AF37" strokeWidth="0.5" />
          <line x1="5" y1="160" x2="315" y2="160" stroke="#D4AF37" strokeWidth="0.5" />
          <line x1="160" y1="5" x2="160" y2="315" stroke="#D4AF37" strokeWidth="0.5" />
        </svg>
        {/* Subtle center diamond */}
        <svg
          className="absolute left-1/2 top-1/2 h-[700px] w-[700px] -translate-x-1/2 -translate-y-1/2 opacity-[0.03]"
          viewBox="0 0 700 700"
          fill="none"
        >
          <rect x="350" y="50" width="424" height="424" rx="4" transform="rotate(45 350 350)" stroke="#D4AF37" strokeWidth="1" />
          <rect x="350" y="120" width="330" height="330" rx="4" transform="rotate(45 350 350)" stroke="#D4AF37" strokeWidth="0.5" />
        </svg>
      </div>

      {/* Language switcher */}
      <div className="absolute right-6 top-6 z-10">
        <div
          className="flex items-center gap-1 rounded-full border p-1 text-xs"
          style={{ borderColor: "rgba(212,175,55,0.35)", backgroundColor: "rgba(255,255,255,0.7)" }}
        >
          {SUPPORTED_LANGUAGES.map((lng) => (
            <button
              key={lng}
              type="button"
              onClick={() => i18n.changeLanguage(lng)}
              className="rounded-full px-3 py-1 font-medium transition-all duration-200"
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

      {/* Logo above card */}
      <div className="relative z-10 mb-8 flex flex-col items-center">
        <div
          className="mb-5 flex h-20 w-20 items-center justify-center rounded-full"
          style={{
            backgroundColor: "#000000",
            border: "1.5px solid rgba(212,175,55,0.5)",
            boxShadow: "0 8px 32px rgba(212,175,55,0.18), 0 2px 8px rgba(0,0,0,0.18)",
          }}
        >
          <img
            src="/logo.jpeg"
            alt="Bella Check"
            className="h-14 w-14 object-contain"
            onError={(e) => {
              e.currentTarget.style.display = "none";
              e.currentTarget.nextSibling.style.display = "flex";
            }}
          />
          {/* Fallback monogram if logo missing */}
          <span
            className="hidden items-center justify-center text-lg font-bold tracking-widest"
            style={{ color: "#D4AF37", display: "none" }}
          >
            BL
          </span>
        </div>

        {/* Brand name */}
        <h1
          className="text-center text-2xl font-bold tracking-[0.3em] uppercase"
          style={{ color: "#000000", fontFamily: "var(--font-display)" }}
        >
          Bella Check
        </h1>

        {/* Gold rule */}
        <div className="mt-3 flex items-center gap-3">
          <div className="h-px w-10" style={{ backgroundColor: "rgba(212,175,55,0.5)" }} />
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
            <rect x="5" y="0.5" width="6.36" height="6.36" rx="0.5" transform="rotate(45 5 5)" fill="#D4AF37" fillOpacity="0.7" />
          </svg>
          <div className="h-px w-10" style={{ backgroundColor: "rgba(212,175,55,0.5)" }} />
        </div>
      </div>

      {/* Login card */}
      <div
        className="relative z-10 w-full max-w-md rounded-2xl bg-white px-8 py-10 sm:px-10"
        style={{
          border: "1px solid rgba(212,175,55,0.2)",
          boxShadow: "0 4px 6px rgba(0,0,0,0.02), 0 20px 60px rgba(0,0,0,0.07), 0 0 0 1px rgba(212,175,55,0.06)",
        }}
      >
        {/* Card heading */}
        <div className="mb-8 text-center">
          <h2
            className="text-2xl font-semibold tracking-wide"
            style={{ color: "#000000", fontFamily: "var(--font-display)" }}
          >
            Bienvenue
          </h2>

          {/* Divider */}
          <div className="my-4 flex items-center gap-4">
            <div className="h-px flex-1" style={{ backgroundColor: "rgba(212,175,55,0.3)" }} />
            <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
              <rect x="4" y="0.5" width="5" height="5" rx="0.4" transform="rotate(45 4 4)" fill="#D4AF37" fillOpacity="0.7" />
            </svg>
            <div className="h-px flex-1" style={{ backgroundColor: "rgba(212,175,55,0.3)" }} />
          </div>

          <p className="text-sm" style={{ color: "#8a8a8a" }}>
            Accédez à votre espace de gestion Bella Check
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Email */}
          <div>
            <label
              className="mb-2 block text-xs font-semibold uppercase tracking-widest"
              style={{ color: "#000000" }}
            >
              {t("login.email")}
            </label>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl px-4 py-3 text-sm outline-none transition-all duration-200"
              style={{
                backgroundColor: "#F8F8F8",
                border: "1px solid #E5E7EB",
                color: "#111827",
              }}
              onFocus={(e) => {
                e.currentTarget.style.border = "1px solid #D4AF37";
                e.currentTarget.style.boxShadow = "0 0 0 3px rgba(212,175,55,0.12)";
              }}
              onBlur={(e) => {
                e.currentTarget.style.border = "1px solid #E5E7EB";
                e.currentTarget.style.boxShadow = "none";
              }}
              placeholder="admin@bellacheck.ma"
            />
          </div>

          {/* Password */}
          <div>
            <label
              className="mb-2 block text-xs font-semibold uppercase tracking-widest"
              style={{ color: "#000000" }}
            >
              {t("login.password")}
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl px-4 py-3 pe-12 text-sm outline-none transition-all duration-200"
                style={{
                  backgroundColor: "#F8F8F8",
                  border: "1px solid #E5E7EB",
                  color: "#111827",
                }}
                onFocus={(e) => {
                  e.currentTarget.style.border = "1px solid #D4AF37";
                  e.currentTarget.style.boxShadow = "0 0 0 3px rgba(212,175,55,0.12)";
                }}
                onBlur={(e) => {
                  e.currentTarget.style.border = "1px solid #E5E7EB";
                  e.currentTarget.style.boxShadow = "none";
                }}
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute end-3 top-1/2 -translate-y-1/2 rounded-md p-1 transition-opacity hover:opacity-70"
                style={{ color: "#9a8a6a" }}
                tabIndex={-1}
                aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
              >
                {showPassword ? (
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4.5 w-4.5">
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                    <line x1="1" y1="1" x2="23" y2="23" />
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4.5 w-4.5">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div
              className="flex items-center gap-2 rounded-xl px-4 py-3 text-sm"
              style={{ backgroundColor: "rgba(220,38,38,0.06)", border: "1px solid rgba(220,38,38,0.2)", color: "#dc2626" }}
            >
              <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              {error}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-sm font-semibold uppercase tracking-widest transition-all duration-300 disabled:pointer-events-none disabled:opacity-60"
            style={{
              backgroundColor: "#D4AF37",
              color: "#000000",
              boxShadow: "0 4px 20px rgba(212,175,55,0.35)",
            }}
            onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = "#b8962e"; e.currentTarget.style.boxShadow = "0 6px 24px rgba(212,175,55,0.45)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "#D4AF37"; e.currentTarget.style.boxShadow = "0 4px 20px rgba(212,175,55,0.35)"; }}
          >
            {isSubmitting && (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-black border-t-transparent" />
            )}
            Se connecter
          </button>

          {/* Back to shop */}
          <Link
            to="/"
            className="flex w-full items-center justify-center gap-1.5 rounded-full border py-3 text-sm font-medium tracking-wide transition-all duration-200"
            style={{
              borderColor: "rgba(212,175,55,0.3)",
              color: "#6b6b6b",
              backgroundColor: "transparent",
            }}
            onMouseEnter={(e) => { e.currentTarget.style.borderColor = "#D4AF37"; e.currentTarget.style.color = "#000000"; }}
            onMouseLeave={(e) => { e.currentTarget.style.borderColor = "rgba(212,175,55,0.3)"; e.currentTarget.style.color = "#6b6b6b"; }}
          >
            <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
            Retour à la boutique
          </Link>
        </form>
      </div>

      {/* Footer */}
      <p className="relative z-10 mt-8 text-center text-xs" style={{ color: "rgba(0,0,0,0.3)" }}>
        © {new Date().getFullYear()} Bella Check — Administration
      </p>
    </div>
  );
}
