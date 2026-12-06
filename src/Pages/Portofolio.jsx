import { useEffect, useState, useCallback } from "react";
import { Code, Award, Boxes, ChevronDown, ChevronUp } from "lucide-react";
import { supabase } from "../supabase";
import CardProject from "../components/CardProject";
import TechStackIcon from "../components/TechStackIcon";
import Certificate from "../components/Certificate";
import { usePortfolioSettings } from "../hooks/usePortfolioSettings";

const TABS = [
  { id: "projects", label: "Projects", icon: Code },
  { id: "certificates", label: "Certificates", icon: Award },
  { id: "stack", label: "Tech stack", icon: Boxes },
];

const ToggleButton = ({ onClick, isShowingMore }) => (
  <button
    type="button"
    onClick={onClick}
    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1E293B] hover:bg-[#334155] border border-[#475569] text-sm font-medium text-[#F8FAFC] transition-colors duration-150"
  >
    <span>{isShowingMore ? "Show less" : "Show all"}</span>
    {isShowingMore ? (
      <ChevronUp className="w-4 h-4 text-[#BAE6FD]" strokeWidth={1.5} />
    ) : (
      <ChevronDown className="w-4 h-4 text-[#BAE6FD]" strokeWidth={1.5} />
    )}
  </button>
);

export default function FullWidthTabs() {
  const { settings, loading: settingsLoading } = usePortfolioSettings();
  const techStacks = settings.skills_json || [];
  const [activeTab, setActiveTab] = useState("projects");
  const [projects, setProjects] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [showAllProjects, setShowAllProjects] = useState(false);
  const [showAllCertificates, setShowAllCertificates] = useState(false);

  const initialItems = typeof window !== "undefined" && window.innerWidth < 768 ? 4 : 6;

  const fetchData = useCallback(async () => {
    try {
      const [projectsResponse, certificatesResponse] = await Promise.all([
        supabase.from("projects").select("*").order("id", { ascending: false }),
        supabase.from("certificates").select("*").order("id", { ascending: false }),
      ]);

      if (projectsResponse.error) throw projectsResponse.error;
      if (certificatesResponse.error) throw certificatesResponse.error;

      const projectData = projectsResponse.data || [];
      const certificateData = certificatesResponse.data || [];

      setProjects(projectData);
      setCertificates(certificateData);

      localStorage.setItem("projects", JSON.stringify(projectData));
      localStorage.setItem("certificates", JSON.stringify(certificateData));
      window.dispatchEvent(new Event("portfolioDataUpdated"));
    } catch (error) {
      console.error("Error fetching portfolio data:", error.message);
    }
  }, []);

  useEffect(() => {
    const cachedProjects = localStorage.getItem("projects");
    const cachedCertificates = localStorage.getItem("certificates");

    if (cachedProjects && cachedCertificates) {
      try {
        setProjects(JSON.parse(cachedProjects));
        setCertificates(JSON.parse(cachedCertificates));
      } catch {
        // Ignore corrupt localStorage cache
      }
    }

    fetchData();
  }, [fetchData]);

  const displayedProjects = showAllProjects ? projects : projects.slice(0, initialItems);
  const displayedCertificates = showAllCertificates
    ? certificates
    : certificates.slice(0, initialItems);

  const tabCounts = {
    projects: projects.length,
    certificates: certificates.length,
    stack: techStacks.length,
  };

  return (
    <section
      id="Portofolio"
      className="relative z-10 py-20 lg:py-24 border-t border-[#475569]/30"
    >
      <div className="max-w-6xl mx-auto px-6">
        <div className="mb-10 max-w-2xl">
          <p className="font-mono text-xs text-[#BAE6FD] mb-2">Selected work</p>
          <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#F8FAFC]">
            Portfolio showcase
          </h2>
          <p className="mt-3 text-base text-[#94A3B8]">
            Production systems, validated credentials, and the core technologies behind them.
          </p>
        </div>

        {/* Ergonomic tab bar with #2563EB active indicator only */}
        <div
          role="tablist"
          aria-label="Portfolio sections"
          className="flex items-center gap-1 border-b border-[#475569]/50 mb-8 overflow-x-auto"
        >
          {TABS.map(({ id, label, icon: Icon }) => {
            const selected = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                id={`portfolio-tab-${id}`}
                aria-selected={selected}
                aria-controls={`portfolio-panel-${id}`}
                onClick={() => setActiveTab(id)}
                className={`relative inline-flex items-center gap-2 px-4 py-3 text-sm font-medium whitespace-nowrap transition-colors duration-150 ${
                  selected
                    ? "text-[#F8FAFC]"
                    : "text-[#94A3B8] hover:text-[#CBD5E1]"
                }`}
              >
                <Icon
                  className={`w-4 h-4 ${selected ? "text-[#BAE6FD]" : "text-[#64748B]"}`}
                  strokeWidth={1.5}
                />
                <span>{label}</span>
                <span className="font-mono tabular-nums text-xs text-[#64748B]">
                  {tabCounts[id]}
                </span>
                <span
                  className={`absolute left-0 right-0 bottom-0 h-0.5 bg-[#2563EB] transition-opacity duration-150 ${
                    selected ? "opacity-100" : "opacity-0"
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Projects panel */}
        {activeTab === "projects" && (
          <div
            role="tabpanel"
            id="portfolio-panel-projects"
            aria-labelledby="portfolio-tab-projects"
          >
            {displayedProjects.length === 0 ? (
              <div className="rounded-xl bg-[#1E293B] border border-[#475569]/40 p-12 text-center text-sm text-[#94A3B8]">
                No projects published yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {displayedProjects.map((project, index) => (
                  <CardProject
                    key={project.id || index}
                    Img={project.Img}
                    Title={project.Title}
                    Description={project.Description}
                    Link={project.Link}
                    TechStack={project.TechStack}
                    id={project.id}
                  />
                ))}
              </div>
            )}

            {projects.length > initialItems && (
              <div className="mt-8">
                <ToggleButton
                  onClick={() => setShowAllProjects((prev) => !prev)}
                  isShowingMore={showAllProjects}
                />
              </div>
            )}
          </div>
        )}

        {/* Certificates panel */}
        {activeTab === "certificates" && (
          <div
            role="tabpanel"
            id="portfolio-panel-certificates"
            aria-labelledby="portfolio-tab-certificates"
          >
            {displayedCertificates.length === 0 ? (
              <div className="rounded-xl bg-[#1E293B] border border-[#475569]/40 p-12 text-center text-sm text-[#94A3B8]">
                No certificate images uploaded yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {displayedCertificates.map((certificate, index) => (
                  <Certificate key={certificate.id || index} ImgSertif={certificate.Img} />
                ))}
              </div>
            )}

            {certificates.length > initialItems && (
              <div className="mt-8">
                <ToggleButton
                  onClick={() => setShowAllCertificates((prev) => !prev)}
                  isShowingMore={showAllCertificates}
                />
              </div>
            )}
          </div>
        )}

        {/* Tech stack panel */}
        {activeTab === "stack" && (
          <div
            role="tabpanel"
            id="portfolio-panel-stack"
            aria-labelledby="portfolio-tab-stack"
          >
            {settingsLoading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-28 rounded-xl bg-[#1E293B] border border-[#475569]/30"
                  />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {techStacks.map((stack, index) => (
                  <TechStackIcon
                    key={`${stack.language}-${index}`}
                    TechStackIcon={stack.icon}
                    Language={stack.language}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
