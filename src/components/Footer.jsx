const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative z-10 border-t border-slate-700/50 bg-[#0B1120]">
      <div className="max-w-6xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-[#94A3B8]">
        <p className="font-mono tabular-nums text-xs">
          © {currentYear}{" "}
          <a
            href="#Home"
            className="text-[#CBD5E1] hover:text-[#F8FAFC] hover:underline underline-offset-4 decoration-[#38BDF8]"
          >
            Wahyu Nur Hidayat
          </a>
        </p>
        <div className="flex items-center gap-6 text-xs">
          <a href="#About" className="hover:text-[#F8FAFC] transition-colors duration-150">
            About
          </a>
          <a href="#Resume" className="hover:text-[#F8FAFC] transition-colors duration-150">
            Resume
          </a>
          <a href="#Portofolio" className="hover:text-[#F8FAFC] transition-colors duration-150">
            Projects
          </a>
          <a href="#Contact" className="hover:text-[#F8FAFC] transition-colors duration-150">
            Contact
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
