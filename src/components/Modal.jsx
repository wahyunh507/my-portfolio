import { useState } from "react";
import { X, ArrowRight, ExternalLink } from "lucide-react";

const ProjectCardModal = ({ title, description, link }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1E293B] hover:bg-[#334155] border border-[#475569] text-sm text-[#F8FAFC] transition-colors duration-150"
        onClick={() => setIsOpen(true)}
      >
        <span>Details</span>
        <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/80 backdrop-blur-sm"
          onClick={() => setIsOpen(false)}
        >
          <div
            className="relative w-full max-w-md rounded-2xl bg-[#1E293B] border border-[#475569]/60 p-6 text-[#F8FAFC]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Close modal"
              className="absolute top-4 right-4 rounded-lg p-1.5 text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#334155] transition-colors duration-150"
              onClick={() => setIsOpen(false)}
            >
              <X className="h-4 w-4" strokeWidth={1.5} />
            </button>
            <h2 className="mb-3 text-lg font-medium text-[#F8FAFC]">{title}</h2>
            <p className="mb-6 text-sm text-[#CBD5E1] leading-relaxed">{description}</p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                className="px-4 py-2 rounded-lg bg-[#0F172A] border border-[#475569] text-sm font-medium text-[#CBD5E1] hover:text-[#F8FAFC] transition-colors duration-150"
                onClick={() => setIsOpen(false)}
              >
                Close
              </button>
              {link && (
                <a
                  href={link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] px-4 py-2 text-sm font-medium text-white transition-colors duration-150"
                >
                  <span>Live demo</span>
                  <ExternalLink className="h-4 w-4" strokeWidth={1.5} />
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ProjectCardModal;
