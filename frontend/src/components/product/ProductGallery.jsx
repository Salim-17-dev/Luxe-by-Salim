import { useState } from "react";
import Modal from "../ui/Modal";

export default function ProductGallery({ images = [] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isZoomOpen, setIsZoomOpen] = useState(false);
  const active = images[activeIndex];

  function showPrev(e) {
    e.stopPropagation();
    setActiveIndex((i) => (i - 1 + images.length) % images.length);
  }

  function showNext(e) {
    e.stopPropagation();
    setActiveIndex((i) => (i + 1) % images.length);
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => active && setIsZoomOpen(true)}
        className="group relative mb-3 block aspect-square w-full cursor-zoom-in overflow-hidden rounded-[22px] bg-gray-light shadow-[0_4px_20px_rgba(17,24,39,0.06)]"
      >
        {active && (
          <img
            src={active.url}
            alt=""
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        )}
        <span className="absolute bottom-3 end-3 rounded-full bg-white/90 px-3 py-1 text-xs font-medium text-ink opacity-0 shadow transition-opacity group-hover:opacity-100">
          ⤢
        </span>
      </button>

      {images.length > 1 && (
        <div className="flex gap-3 overflow-x-auto">
          {images.map((image, index) => (
            <button
              key={image.id}
              type="button"
              onClick={() => setActiveIndex(index)}
              className={`h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 transition-all ${
                index === activeIndex ? "border-violet" : "border-transparent opacity-70 hover:border-gray-mid hover:opacity-100"
              }`}
            >
              <img src={image.url} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}

      <Modal isOpen={isZoomOpen} onClose={() => setIsZoomOpen(false)} className="max-w-[92vw] bg-transparent p-0 shadow-none">
        <div className="relative">
          <button
            type="button"
            onClick={() => setIsZoomOpen(false)}
            className="absolute end-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-ink shadow-md transition-colors hover:bg-violet hover:text-white"
            aria-label="fermer"
          >
            ✕
          </button>
          {active && (
            <img src={active.url} alt="" className="max-h-[88vh] w-full rounded-[18px] object-contain" />
          )}
          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={showPrev}
                className="absolute start-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink shadow-md transition-colors hover:bg-violet hover:text-white"
                aria-label="précédent"
              >
                ‹
              </button>
              <button
                type="button"
                onClick={showNext}
                className="absolute end-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink shadow-md transition-colors hover:bg-violet hover:text-white"
                aria-label="suivant"
              >
                ›
              </button>
            </>
          )}
        </div>
      </Modal>
    </div>
  );
}
