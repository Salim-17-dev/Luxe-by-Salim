import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { isRtl } from "../../i18n";

export default function Carousel({ children, itemClassName = "w-[72vw] sm:w-[250px]" }) {
  const { i18n } = useTranslation();
  const scrollRef = useRef(null);
  const rtl = isRtl(i18n.language);

  function scrollBy(amount) {
    scrollRef.current?.scrollBy({ left: rtl ? -amount : amount, behavior: "smooth" });
  }

  if (!children?.length) return null;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => scrollBy(-320)}
        className="absolute start-0 top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 -translate-x-3 items-center justify-center rounded-full bg-white text-ink shadow-lg transition-transform hover:scale-110 rtl:translate-x-3 md:flex"
        aria-label="précédent"
      >
        ‹
      </button>

      <div
        ref={scrollRef}
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-1 pb-3 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {children.map((child, index) => (
          <div key={index} className={`shrink-0 snap-start ${itemClassName}`}>
            {child}
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() => scrollBy(320)}
        className="absolute end-0 top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 translate-x-3 items-center justify-center rounded-full bg-white text-ink shadow-lg transition-transform hover:scale-110 rtl:-translate-x-3 md:flex"
        aria-label="suivant"
      >
        ›
      </button>
    </div>
  );
}
