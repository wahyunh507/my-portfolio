import { CheckCircle2 } from "lucide-react";
import { Link } from "react-router-dom";

const ThankYouPage = () => (
  <div className="relative z-10 min-h-screen bg-[#0F172A] flex items-center justify-center px-6">
    <div className="max-w-md w-full rounded-2xl bg-[#1E293B] border border-[#475569]/50 p-8 text-center space-y-5">
      <div className="w-12 h-12 mx-auto rounded-xl bg-[#0D9488]/15 border border-[#0D9488]/40 flex items-center justify-center text-[#0D9488]">
        <CheckCircle2 className="w-6 h-6" strokeWidth={1.5} />
      </div>
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold text-[#F8FAFC]">Message received</h1>
        <p className="text-sm text-[#CBD5E1]">
          Thank you for getting in touch. I will reply as soon as possible.
        </p>
      </div>
      <Link
        to="/"
        className="inline-flex items-center justify-center h-10 px-5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-medium transition-colors duration-150"
      >
        Return home
      </Link>
    </div>
  </div>
);

export default ThankYouPage;
