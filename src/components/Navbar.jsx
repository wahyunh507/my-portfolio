import { useState, useEffect } from "react";
import { Menu, X } from "lucide-react";

const NAV_ITEMS = [
  { href: "#Home", label: "Home" },
  { href: "#About", label: "About" },
  { href: "#Resume", label: "Resume" },
  { href: "#Portofolio", label: "Projects" },
  { href: "#Contact", label: "Contact" },
];

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("Home");

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 16);
      const scrollPos = window.scrollY + 180;

      for (let i = NAV_ITEMS.length - 1; i >= 0; i--) {
        const item = NAV_ITEMS[i];
        const el = document.querySelector(item.href);
        if (el && scrollPos >= el.offsetTop) {
          setActiveSection(item.href.slice(1));
          break;
        }
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const scrollToSection = (e, href) => {
    e.preventDefault();
    const section = document.querySelector(href);
    if (section) {
      const top = section.offsetTop - 72;
      window.scrollTo({ top, behavior: "smooth" });
    }
    setIsOpen(false);
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-200 ${
        isOpen || scrolled
          ? "bg-[#0B1120]/95 backdrop-blur-md border-b border-slate-700/50"
          : "bg-transparent border-b border-transparent"
      }`}
    >
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex items-center justify-between h-16">
          <a
            href="#Home"
            onClick={(e) => scrollToSection(e, "#Home")}
            className="inline-flex items-center gap-2.5 text-[15px] font-medium text-[#F8FAFC] hover:text-[#38BDF8] transition-colors duration-150"
          >
            <span className="w-2 h-2 rounded-full bg-[#F97316]" aria-hidden="true" />
            <span>Wahyu Nur Hidayat</span>
          </a>

          <nav className="hidden md:flex items-center gap-7" aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => {
              const active = activeSection === item.href.slice(1);
              return (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => scrollToSection(e, item.href)}
                  className={`relative py-2 text-sm font-medium transition-colors duration-150 ${
                    active
                      ? "text-[#F8FAFC]"
                      : "text-[#94A3B8] hover:text-[#F8FAFC]"
                  }`}
                >
                  {item.label}
                  <span
                    className={`absolute left-0 right-0 -bottom-px h-0.5 rounded-full bg-[#38BDF8] transition-opacity duration-150 ${
                      active ? "opacity-100" : "opacity-0"
                    }`}
                  />
                </a>
              );
            })}
            <a
              href="#Contact"
              onClick={(e) => scrollToSection(e, "#Contact")}
              className="px-4 py-2 rounded-lg bg-[#1E293B] hover:bg-slate-700/80 border border-slate-700/60 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] text-[#F8FAFC] text-sm font-medium transition-colors duration-150"
            >
              Get in touch
            </a>
          </nav>

          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={isOpen}
            className="md:hidden p-2 rounded-lg text-[#CBD5E1] hover:text-[#F8FAFC] hover:bg-[#1E293B] border border-transparent hover:border-slate-700/60 transition-colors duration-150"
          >
            {isOpen ? (
              <X className="w-5 h-5" strokeWidth={1.5} />
            ) : (
              <Menu className="w-5 h-5" strokeWidth={1.5} />
            )}
          </button>
        </div>
      </div>

      {isOpen && (
        <div className="md:hidden bg-[#0B1120] border-b border-slate-700/50">
          <nav className="max-w-6xl mx-auto px-6 py-4 flex flex-col gap-1" aria-label="Mobile navigation">
            {NAV_ITEMS.map((item) => {
              const active = activeSection === item.href.slice(1);
              return (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => scrollToSection(e, item.href)}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150 ${
                    active
                      ? "bg-[#111827] border border-slate-700/50 text-[#F8FAFC]"
                      : "text-[#CBD5E1] hover:bg-[#111827]/70 hover:text-[#F8FAFC]"
                  }`}
                >
                  <span>{item.label}</span>
                  {active && <span className="w-1.5 h-1.5 rounded-full bg-[#38BDF8]" />}
                </a>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
};

export default Navbar;
