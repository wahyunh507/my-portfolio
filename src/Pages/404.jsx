import { Home, ArrowLeft, SearchX } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

export default function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="relative z-10 min-h-screen bg-[#0F172A] flex items-center justify-center px-6">
      <div className="max-w-md w-full rounded-2xl bg-[#1E293B] border border-[#475569]/50 p-8 text-center space-y-6">
        <div className="w-12 h-12 mx-auto rounded-xl bg-[#0F172A] border border-[#475569]/60 flex items-center justify-center text-[#BAE6FD]">
          <SearchX className="w-6 h-6" strokeWidth={1.5} />
        </div>

        <div className="space-y-2">
          <p className="font-mono tabular-nums text-xs text-[#94A3B8]">Error 404</p>
          <h1 className="text-2xl font-semibold text-[#F8FAFC]">Page not found</h1>
          <p className="text-sm text-[#CBD5E1] leading-relaxed">
            The page you requested has been moved, deleted, or does not exist.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg bg-[#0F172A] hover:bg-[#334155] border border-[#475569] text-sm font-medium text-[#F8FAFC] transition-colors duration-150"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
            <span>Go back</span>
          </button>

          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-medium transition-colors duration-150"
          >
            <Home className="w-4 h-4" strokeWidth={1.5} />
            <span>Home</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
