import { useTranslation } from "react-i18next";
import { useRef } from "react";

export default function ImageUploader({ images = [], onUpload, onDelete }) {
  const { t } = useTranslation("admin");
  const inputRef = useRef(null);

  function handleFileChange(e) {
    const filesArr = e.target.files ? Array.from(e.target.files) : [];
    if (filesArr.length) {
      if (typeof onUpload === "function") {
        onUpload(filesArr);
      }
      // Clear the input so the same file can be re-selected later
      try {
        if (inputRef.current) inputRef.current.value = null;
        else e.target.value = "";
      } catch (err) {
        e.target.value = "";
      }
    }
  }

  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-3">
        {images.map((image) => (
          <div key={image.id} className="relative h-24 w-24 overflow-hidden rounded-xl border border-gray-mid">
            <img src={image.url} alt="" className="h-full w-full object-cover" />
            {image.is_primary && (
              <span className="absolute bottom-1 start-1 rounded bg-violet px-1.5 py-0.5 text-[10px] text-white">★</span>
            )}
            <button
              type="button"
              onClick={() => onDelete(image.id)}
              className="absolute end-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/60 text-xs text-white"
            >
              x
            </button>
          </div>
        ))}
      </div>

      <label className="inline-block cursor-pointer rounded-xl border border-dashed border-gray-mid px-4 py-2 text-sm text-ink/70 hover:border-violet hover:text-violet">
        {t("products.uploadImages")}
        <input ref={inputRef} type="file" accept="image/*" multiple className="hidden" onChange={handleFileChange} />
      </label>
    </div>
  );
}
