import { useTranslation } from "react-i18next";
import Badge from "../ui/Badge";
import { ORDER_STATUS_COLORS } from "../../lib/constants";

export default function OrderStatusBadge({ status }) {
  const { t } = useTranslation("admin");

  return <Badge className={ORDER_STATUS_COLORS[status]}>{t(`orders.statusValues.${status}`)}</Badge>;
}
