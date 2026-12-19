import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X, Maximize2 } from "lucide-react";
import { responsiveImageProps } from "../utils/imageUpload";

const Certificate = ({ ImgSertif }) => {
  const [open, setOpen] = useState(false);
  const [imgOk, setImgOk] = useState(true);
  const triggerRef = useRef(null);
  const closeRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    closeRef.current?.focus();
    const trigger = triggerRef.current;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      trigger?.focus();
    };
  }, [open]);

  const imgProps = responsiveImageProps(ImgSertif);

  if (!imgOk) {
    return (
      <div className="flex aspect-[16/11.5] flex-col items-center justify-center gap-2 border border-dashed border-line text-quiet">
        <Maximize2 className="w-4 h-4" aria-hidden="true" />
        <p className="text-[11px] uppercase tracking-tight2">Image unavailable</p>
      </div>
    );
  }

  return (
    <div className="w-full">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-label="View certificate"
        className="group relative block w-full overflow-hidden rounded-panel border border-line-control bg-surface-deep transition-colors duration-200 ease-craft hover:border-ink/70 cursor-pointer"
      >
        <img
          {...imgProps}
          alt="Certificate"
          loading="lazy"
          decoding="async"
          width={1280}
          height={920}
          onError={() => setImgOk(false)}
          className="w-full aspect-[16/11.5] object-contain"
        />

        <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-surface-deep/85 text-ink opacity-0 transition-opacity duration-200 group-hover:opacity-100">
          <Maximize2 className="w-6 h-6" aria-hidden="true" />
          <span className="text-xs uppercase font-medium leading-none tracking-tighter">View Certificate</span>
        </span>
      </button>

      {open && createPortal(
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Full certificate view"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-surface-deep/95"
          onClick={() => setOpen(false)}
        >
          <div
            className="relative max-w-[90vw] max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              ref={closeRef}
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close certificate preview"
              className="absolute right-2 top-2 z-10 inline-flex h-11 w-11 items-center justify-center border border-line-control bg-surface text-ink transition-colors duration-200 hover:border-accent hover:text-accent"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
            <img
              src={ImgSertif}
              alt="Full certificate view"
              width={1280}
              height={920}
              decoding="async"
              className="block max-w-full max-h-[90vh] mx-auto object-contain border border-line"
            />
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

export default Certificate;
