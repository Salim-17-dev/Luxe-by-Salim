import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/**
 * ScrollToTop — composant global de restauration du scroll.
 *
 * Placé une seule fois dans App.jsx à l'intérieur de <BrowserRouter>.
 * À chaque changement de route, il ramène la fenêtre en haut de page
 * de façon instantanée (sans animation), sauf si la navigation cible
 * une ancre (#) — dans ce cas le comportement natif du navigateur est
 * conservé pour que le scroll vers l'élément ciblé fonctionne normalement.
 */
export default function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    // Si l'URL contient une ancre, on laisse le navigateur gérer le scroll
    // vers l'élément cible (comportement natif attendu).
    if (hash) return;

    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname, hash]);

  // Ce composant ne rend rien dans le DOM.
  return null;
}
