import { Link } from "react-router-dom";
import { ExternalLink, ArrowRight, FolderGit2 } from "lucide-react";
import { toSlug } from "../utils/slug";

const CardProject = ({ Img, Title, Description, Link: ProjectLink, TechStack, id }) => {
  return (
    <article className="group flex flex-col rounded-xl bg-[#111827] border border-slate-700/50 hover:border-[#38BDF8]/50 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] overflow-hidden transition-colors duration-150 h-full">
      <div className="aspect-[16/9] bg-[#0B1120] border-b border-slate-700/50 overflow-hidden">
        {Img ? (
          <img
            src={Img}
            alt={Title}
            loading="lazy"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-[#94A3B8]">
            <FolderGit2 className="w-8 h-8" strokeWidth={1.5} />
          </div>
        )}
      </div>

      <div className="p-5 flex flex-col flex-1">
        <h3 className="text-base font-medium text-[#F8FAFC] leading-snug">
          {Title}
        </h3>

        {Description && (
          <p className="mt-2 text-sm text-[#CBD5E1] leading-relaxed line-clamp-2">
            {Description}
          </p>
        )}

        {Array.isArray(TechStack) && TechStack.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {TechStack.slice(0, 4).map((tech) => (
              <span
                key={tech}
                className="px-2 py-0.5 rounded bg-[#0B1120] border border-slate-700/60 font-mono text-[11px] text-[#38BDF8]"
              >
                {tech}
              </span>
            ))}
          </div>
        )}

        <div className="mt-auto pt-5 flex items-center justify-between gap-3 border-t border-slate-700/40">
          {ProjectLink ? (
            <a
              href={ProjectLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#38BDF8] hover:underline underline-offset-4"
            >
              <span>Live demo</span>
              <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} />
            </a>
          ) : (
            <span className="font-mono text-xs text-[#94A3B8]">Internal / On-prem</span>
          )}

          {id ? (
            <Link
              to={`/project/${toSlug(Title)}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1E293B] hover:bg-slate-700/80 border border-slate-700/60 text-xs font-medium text-[#F8FAFC] transition-colors duration-150"
            >
              <span>Details</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#38BDF8]" strokeWidth={1.5} />
            </Link>
          ) : (
            <span className="text-xs text-[#94A3B8]">No details</span>
          )}
        </div>
      </div>
    </article>
  );
};

export default CardProject;
