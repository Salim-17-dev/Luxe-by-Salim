import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import LanguageSwitcher from "./LanguageSwitcher";
import { useCartStore } from "../../features/cart/cartStore";
import { useFavoritesStore } from "../../features/favorites/favoritesStore";
import { useUiStore } from "../../features/ui/uiStore";

export default function Header() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [isScrolled, setIsScrolled] = useState(false);
  const itemCount = useCartStore((state) => state.itemCount());
  const favoritesCount = useFavoritesStore((state) => state.products.length);
  const openCart = useUiStore((s) => s.openCart);

  useEffect(() => {
    function handleScroll() {
      setIsScrolled(window.scrollY > 12);
    }
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const links = [
    { to: "/", label: t("nav.shop") },
    { to: "/nouveautes", label: t("nav.newArrivals") },
    { to: "/promotions", label: t("nav.promotions") },
    { to: "/contact", label: t("nav.contact") },
  ];

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium tracking-wide transition-colors ${isActive ? "text-[#D4AF37]" : "text-ink hover:text-[#D4AF37]"}`;

  function handleSearchSubmit(e) {
    e.preventDefault();
    if (!searchValue.trim()) return;
    navigate(`/?recherche=${encodeURIComponent(searchValue.trim())}`);
    setSearchOpen(false);
  }

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        isScrolled || menuOpen
          ? "glass-panel border-b border-gray-mid/40 shadow-[0_4px_24px_rgba(212,175,55,0.08)]"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5 font-display text-xl font-bold tracking-widest text-ink uppercase">
          <img src="/logo.png" alt="BELLA LUXE" className="h-9 w-9 object-contain rounded-full shadow-[0_2px_8px_rgba(212,175,55,0.25)]" />
          <h1 className="text-ink font-display text-xl font-bold tracking-widest uppercase sm:text-2xl lg:text-3xl xl:text-4xl">
            BELLA <span className="text-[#D4AF37]">LUXE</span>
          </h1>
        </Link>

        <nav className="hidden items-center gap-8 lg:flex">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} className={navLinkClass} end={link.to === "/"}>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-3">
          <LanguageSwitcher className="hidden bg-white/70 sm:flex" />

          <div className="hidden items-center sm:flex">
            {searchOpen ? (
              <form onSubmit={handleSearchSubmit} className="flex items-center">
                <input
                  autoFocus
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  onBlur={() => !searchValue && setSearchOpen(false)}
                  placeholder={t("shop:searchPlaceholder")}
                  className="w-40 rounded-full border border-gray-mid bg-white/90 px-4 py-1.5 text-sm focus:border-[#D4AF37] focus:outline-none lg:w-56"
                />
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="p-2 text-ink transition-colors hover:text-[#D4AF37]"
                aria-label={t("actions.search")}
              >
                <SearchIcon />
              </button>
            )}
          </div>

          <Link to="/favoris" className="relative p-2 text-ink transition-colors hover:text-[#D4AF37]" aria-label={t("nav.favorites")}>
            <HeartIcon />
            {favoritesCount > 0 && <CountBadge count={favoritesCount} />}
          </Link>
          <button
            type="button"
            onClick={openCart}
            className="relative p-2 text-ink transition-colors hover:text-[#D4AF37]"
            aria-label={t("nav.cart")}
          >
            <BagIcon />
            {itemCount > 0 && <CountBadge count={itemCount} />}
          </button>
          <button
            className="p-2 text-ink lg:hidden"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="menu"
          >
            <MenuIcon />
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="glass-panel border-t border-gray-mid/40 lg:hidden">
          <form onSubmit={handleSearchSubmit} className="px-4 pt-3">
            <input
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder={t("shop:searchPlaceholder")}
              className="w-full rounded-full border border-gray-mid bg-white px-4 py-2 text-sm focus:border-[#D4AF37] focus:outline-none"
            />
          </form>
          <nav className="flex flex-col gap-1 px-4 py-3">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={navLinkClass}
                end={link.to === "/"}
                onClick={() => setMenuOpen(false)}
              >
                <div className="py-2">{link.label}</div>
              </NavLink>
            ))}
            <NavLink to="/a-propos" className={navLinkClass} onClick={() => setMenuOpen(false)}>
              <div className="py-2">{t("nav.about")}</div>
            </NavLink>
            <div className="py-2">
              <LanguageSwitcher />
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}

function CountBadge({ count }) {
  return (
    <span className="absolute -top-1 -end-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#D4AF37] text-[10px] font-semibold text-black">
      {count}
    </span>
  );
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-6 w-6">
      <circle cx="11" cy="11" r="7" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  );
}

function HeartIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-6 w-6">
      <path d="M12 21s-7.5-4.7-10-9.3C.5 8 2 4 6 4c2.2 0 3.6 1.2 4.5 2.4C11.4 5.2 12.8 4 15 4c4 0 5.5 4 4 7.7C19.5 16.3 12 21 12 21Z" />
    </svg>
  );
}

function BagIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-6 w-6">
      <path d="M6 8h12l1 12H5L6 8Z" />
      <path d="M9 8V6a3 3 0 0 1 6 0v2" />
    </svg>
  );
}

function MenuIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-6 w-6">
      <path d="M4 6h16M4 12h16M4 18h16" />
    </svg>
  );
}
