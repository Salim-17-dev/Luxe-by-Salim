import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { fetchInstagramGallery } from "../../services/supabase/instagram";

export default function InstagramGallery() {
  const { t } = useTranslation("home");
  const [data, setData] = useState(null);

  useEffect(() => {
    // Only fetch once on component mount
    fetchInstagramGallery().then(setData);
  }, []);

  if (!data?.posts?.length) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-6 text-center">
        <h2 className="font-display text-2xl font-semibold text-ink sm:text-3xl">{t("instagram.title")}</h2>
        <div className="mx-auto mt-3 h-px w-16 bg-violet" />
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6">
        {data.posts.slice(0, 6).map((post) => (
          <a
            key={post.id}
            href={post.link_url || data.profile_url}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative aspect-square overflow-hidden rounded-2xl bg-gray-light"
          >
            <img
              src={post.image_url}
              alt=""
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
            />
            <div className="absolute inset-0 flex items-center justify-center bg-ink/0 opacity-0 transition-all duration-300 group-hover:bg-ink/40 group-hover:opacity-100">
              <InstagramIcon />
            </div>
          </a>
        ))}
      </div>

      {data.profile_url && (
        <div className="mt-8 text-center">
          <a
            href={data.profile_url}
            target="_blank"
            rel="noopener noreferrer"
            className="gradient-violet inline-block rounded-full px-6 py-3 text-sm font-medium text-white shadow-[0_8px_24px_rgba(124, 58, 237,0.3)] transition-transform hover:scale-105"
          >
            {t("instagram.cta")}
          </a>
        </div>
      )}
    </section>
  );
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.8" className="h-7 w-7">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="white" stroke="none" />
    </svg>
  );
}
