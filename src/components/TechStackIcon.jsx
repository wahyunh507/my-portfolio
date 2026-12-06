import { useState } from "react";

const TechStackIcon = ({ TechStackIcon: iconSrc, Language }) => {
  const [imgError, setImgError] = useState(false);

  const initials = (Language || "TK")
    .split(/[\s/&-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");

  const normalizedSrc =
    iconSrc && !iconSrc.startsWith("http") && !iconSrc.startsWith("/")
      ? `/${iconSrc}`
      : iconSrc;

  return (
    <div className="p-4 rounded-xl bg-[#111827] border border-slate-700/50 hover:border-[#38BDF8]/50 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] transition-colors duration-150 flex flex-col items-center justify-center gap-3 text-center">
      {normalizedSrc && !imgError ? (
        <img
          src={normalizedSrc}
          alt={`${Language} icon`}
          onError={() => setImgError(true)}
          className="h-10 w-10 object-contain"
          loading="lazy"
        />
      ) : (
        <div className="h-10 w-10 rounded-lg bg-[#0B1120] border border-slate-700/60 flex items-center justify-center font-mono text-xs font-medium text-[#38BDF8]">
          {initials}
        </div>
      )}
      <span className="text-xs sm:text-sm font-medium text-[#CBD5E1]">
        {Language}
      </span>
    </div>
  );
};

export default TechStackIcon;
