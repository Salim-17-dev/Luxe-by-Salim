import { Helmet } from "react-helmet-async";

export function Seo({ title, description }) {
  const fullTitle = title ? `${title} | Bella Check` : "Bella Check";
  const defaultDesc = "Bella Check – Bijoux inoxydables, maquillage et parfums de qualité premium.";
  const activeDesc = description || defaultDesc;

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={activeDesc} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={activeDesc} />
      <meta property="og:site_name" content="Bella Check" />
    </Helmet>
  );
}
