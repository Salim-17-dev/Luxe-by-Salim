import { Helmet } from "react-helmet-async";

export function Seo({ title, description }) {
  const fullTitle = title ? `${title} | BELLA LUXE` : "BELLA LUXE";
  const defaultDesc = "BELLA LUXE – Bijoux inoxydables, maquillage et parfums de qualité premium.";
  const activeDesc = description || defaultDesc;

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={activeDesc} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={activeDesc} />
      <meta property="og:site_name" content="BELLA LUXE" />
    </Helmet>
  );
}
