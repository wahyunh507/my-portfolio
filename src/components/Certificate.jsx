import { useEffect, useState } from "react";
import { Maximize2, X } from "lucide-react";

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

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="group relative block w-full text-left rounded-xl overflow-hidden bg-[#1E293B] border border-[#475569]/50 hover:border-[#64748B] transition-colors duration-150"
      >
        <div className="aspect-[16/11] bg-[#0F172A] overflow-hidden">
          <img
            src={ImgSertif}
            alt="Certificate"
            loading="lazy"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="absolute inset-0 bg-[#0F172A]/60 opacity-0 group-hover:opacity-100 transition-opacity duration-150 flex items-center justify-center">
          <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#1E293B] border border-[#475569] text-xs font-medium text-[#F8FAFC]">
            <Maximize2 className="w-3.5 h-3.5 text-[#BAE6FD]" strokeWidth={1.5} />
            View certificate
          </span>
        </div>
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Certificate full view"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8 bg-[#0F172A]/90 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        >
          <div
            className="relative max-w-5xl max-h-[90vh] w-full flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close certificate preview"
              className="absolute -top-12 right-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1E293B] border border-[#475569] text-xs font-medium text-[#F8FAFC] hover:bg-[#334155] transition-colors duration-150"
            >
              <X className="w-4 h-4" strokeWidth={1.5} />
              Close
            </button>
            <img
              src={ImgSertif}
              alt="Certificate full view"
              className="max-w-full max-h-[85vh] object-contain rounded-xl border border-[#475569]/60 bg-[#1E293B]"
            />
          </div>
        </div>
      )}
    </>
  );
};

export default Certificate;
