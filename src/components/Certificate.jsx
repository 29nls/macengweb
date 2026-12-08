import { useEffect, useState } from "react";
import { X, Maximize2 } from "lucide-react";
import { responsiveImageProps } from "../utils/imageUpload";

const Certificate = ({ ImgSertif }) => {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const imgProps = responsiveImageProps(ImgSertif);

  return (
    <div className="w-full">
      {/* Thumbnail Container */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setOpen(true);
          }
        }}
        className="group relative overflow-hidden rounded-lg shadow-[0_8px_16px_rgba(0,0,0,0.1)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_12px_24px_rgba(0,0,0,0.2)] cursor-pointer"
      >
        <div className="relative before:content-[''] before:absolute before:inset-0 before:bg-black/10 before:z-[1]">
          <img
            {...imgProps}
            alt="Certificate"
            loading="lazy"
            decoding="async"
            className="w-full h-auto block object-cover aspect-[16/11.5] contrast-[1.1] brightness-90 saturate-[1.1] group-hover:contrast-105 group-hover:brightness-100 transition-all duration-300"
          />
        </div>

        {/* Hover Overlay */}
        <div className="absolute inset-0 z-[2] bg-black/35 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center text-white">
          <Maximize2 className="w-9 h-9 mb-2 drop-shadow transform translate-y-2 group-hover:translate-y-0 transition-transform duration-300" />
          <span className="text-base font-semibold drop-shadow transform translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
            View Certificate
          </span>
        </div>
      </div>

      {/* Modal */}
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Certificate Full View"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        >
          <div
            className="relative max-w-[90vw] max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close certificate preview"
              className="absolute right-3 top-3 z-10 p-2 rounded-full bg-black/60 hover:bg-black/80 text-white transition-transform hover:scale-110"
            >
              <X className="w-6 h-6" />
            </button>
            <img
              src={ImgSertif}
              alt="Certificate Full View"
              decoding="async"
              className="block max-w-full max-h-[90vh] mx-auto object-contain rounded-lg"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default Certificate;
