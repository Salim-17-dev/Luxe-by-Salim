import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { HelmetProvider } from "react-helmet-async";
import { BrowserRouter } from "react-router-dom";
import { isRtl } from "./i18n";
import AppRoutes from "./routes/router";
import { useAdminAuthStore } from "./features/auth/adminAuthStore";
import { supabase } from "./lib/supabaseClient";

function useDirectionSync() {
  const { i18n } = useTranslation();

  useEffect(() => {
    async function test() {
      const { data, error } = await supabase
        .from("products")
        .select("*");
  
      console.log(data);
      console.log(error);
    }
  
    test();
  }, []);

  useEffect(() => {
    const applyDirection = (lng) => {
      document.documentElement.lang = lng;
      document.documentElement.dir = isRtl(lng) ? "rtl" : "ltr";
    };

    applyDirection(i18n.language);
    i18n.on("languageChanged", applyDirection);

    return () => i18n.off("languageChanged", applyDirection);
  }, [i18n]);
}

function App() {
  useDirectionSync();

  useEffect(() => {
    useAdminAuthStore.getState().hydrate();
  }, []);

  return (
    <HelmetProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </HelmetProvider>
  );
}

export default App;
