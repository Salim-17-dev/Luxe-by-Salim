import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import Spinner from "../../components/ui/Spinner";
import {
  fetchAdminContactMessages,
  markContactMessageRead,
} from "../../services/supabase/admin/adminContactMessages";

export default function AdminContactMessages() {
  const { t } = useTranslation("admin");
  const [messages, setMessages] = useState(null);

  async function load() {
    setMessages(await fetchAdminContactMessages());
  }

  useEffect(() => {
    load();
  }, []);

  async function handleMarkRead(id) {
    await markContactMessageRead(id);
    load();
  }

  if (!messages) {
    return (
      <div className="flex justify-center py-20">
        <Spinner />
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-6 font-display text-2xl font-semibold text-ink dark:text-gray-100">{t("messages.title")}</h1>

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

        {messages.length === 0 && <p className="py-10 text-center text-ink/50 dark:text-gray-500">{t("common.noResults")}</p>}
      </div>
    </div>
  );
}
