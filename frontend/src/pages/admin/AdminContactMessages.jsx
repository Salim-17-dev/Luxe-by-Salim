import { useEffect, useState, useCallback } from "react";
import { useTranslation } from "react-i18next";
import AdminStateCard from "../../components/admin/AdminStateCard";
import { useToastStore } from "../../components/ui/Toast";
import {
  fetchAdminContactMessages,
  markContactMessageRead,
} from "../../services/supabase/admin/adminContactMessages";

export default function AdminContactMessages() {
  const { t } = useTranslation(["admin", "common"]);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const showToast = useToastStore((s) => s.showToast);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setMessages(await fetchAdminContactMessages());
    } catch (err) {
      setError(err.message || t("common:error"));
      setMessages([]);
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleMarkRead(id) {
    try {
      await markContactMessageRead(id);
      showToast(t("messages.markedRead"));
      await load();
    } catch (err) {
      showToast(err.message || t("messages.markReadFailed"));
    }
  }

  return (
    <div>
      <h1 className="mb-6 font-display text-2xl font-semibold text-ink dark:text-gray-100">{t("messages.title")}</h1>

      {loading ? (
        <AdminStateCard state="loading" title={t("messages.loading")} description={t("common:loading")} />
      ) : error ? (
        <AdminStateCard state="error" title={t("messages.errorTitle")} description={error} actionLabel={t("common:retry")} onAction={load} />
      ) : messages.length === 0 ? (
        <AdminStateCard state="empty" title={t("common.noResults")} description={t("messages.empty")} onAction={load} actionLabel={t("common:refresh")} />
      ) : (
        <div className="space-y-3">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`rounded-2xl bg-white p-5 shadow-[0_4px_20px_rgba(0,0,0,0.06)] dark:bg-gray-900 dark:border dark:border-white/10 ${
              message.is_read ? "opacity-60" : ""
            }`}
          >
            <div className="mb-2 flex items-center justify-between">
              <div>
                <p className="font-medium text-ink dark:text-gray-100">
                  {message.name} {message.subject && `— ${message.subject}`}
                </p>
                <p className="text-xs text-ink/50 dark:text-gray-500">
                  {message.email} {message.phone && `· ${message.phone}`} ·{" "}
                  {new Date(message.created_at).toLocaleString()}
                </p>
              </div>
              {!message.is_read && (
                <button
                  onClick={() => handleMarkRead(message.id)}
                  className="shrink-0 text-sm text-[#C19B2E] hover:underline dark:text-[#D4AF37]"
                >
                  {t("messages.markRead")}
                </button>
              )}
            </div>
            <p className="text-sm text-ink/80 dark:text-gray-300">{message.message}</p>
          </div>
        ))}

        </div>
      )}
    </div>
  );
}
