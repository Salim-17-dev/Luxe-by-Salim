import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Button from "../components/ui/Button";

export default function NotFound() {
  const { t } = useTranslation("common");

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <h1 className="mb-3 font-display text-4xl font-semibold text-ink">404</h1>
      <p className="mb-6 text-ink/70">{t("errors.notFound")}</p>
      <Button as={Link} to="/">
        {t("actions.backToShop")}
      </Button>
    </div>
  );
}
