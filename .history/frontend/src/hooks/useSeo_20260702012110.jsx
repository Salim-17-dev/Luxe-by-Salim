import { Helmet } from "react-helmet-async";

export function Seo({ title, description }) {
  const fullTitle = title ? `${title} | Bella Accessories` : "Bella Accessories";

  return (
    <Helmet>
      <title>{fullTitle}</title>
      {description && <meta name="description" content={description} />}
      <meta property="og:title" content={fullTitle} />
      {description && <meta property="og:description" content={description} />}
    </Helmet>
  );
}
