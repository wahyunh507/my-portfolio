import { useEffect, useState, useCallback, useMemo } from "react";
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

const PROJECT_DOMAINS = [
  { id: "all", label: "All" },
  { id: "ai_devops", label: "AI & DevOps" },
  { id: "iot", label: "IoT & Digital Twin" },
  { id: "enterprise", label: "Enterprise ERP & Mobile" },
];

function getProjectDomains(project) {
  const haystack = [
    project.Title || "",
    project.Description || "",
    ...(Array.isArray(project.TechStack) ? project.TechStack : []),
    ...(Array.isArray(project.Features) ? project.Features : []),
  ]
    .join(" ")
    .toLowerCase();

  const domains = new Set();

  if (
    /funasync|devops|openclaw|ollama|chatops|proxmox|docker|vm |virtualization|ai face|agentic/.test(
      haystack
    )
  ) {
    domains.add("ai_devops");
  }

  if (
    /iot|digital twin|home assistant|webxr|\bvr\b|smart campus|sensor|lora|jar testing|blockchain/.test(
      haystack
    )
  ) {
    domains.add("iot");
  }

  if (
    /erp|erpnext|fiyansa|flutter|laravel|metabase|mobile|attendance|masjid|hr |supply chain/.test(
      haystack
    )
  ) {
    domains.add("enterprise");
  }

  if (domains.size === 0) domains.add("enterprise");
  return domains;
}

const ToggleButton = ({ onClick, isShowingMore }) => (
  <button
    type="button"
    onClick={onClick}
    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#111827] hover:bg-[#1E293B] border border-slate-700/60 hover:border-[#38BDF8]/50 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] text-sm font-medium text-[#F8FAFC] transition-colors duration-150"
  >
    <span>{isShowingMore ? "Show less" : "Show all"}</span>
    {isShowingMore ? (
      <ChevronUp className="w-4 h-4 text-[#38BDF8]" strokeWidth={1.5} />
    ) : (
      <ChevronDown className="w-4 h-4 text-[#38BDF8]" strokeWidth={1.5} />
    )}
  </button>
);

export default function FullWidthTabs() {
  const { settings, loading: settingsLoading } = usePortfolioSettings();
  const techStacks = settings.skills_json || [];
  const [activeTab, setActiveTab] = useState("projects");
  const [projectDomain, setProjectDomain] = useState("all");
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

  // Listen to contextual "Related Project" jump links from #Resume
  useEffect(() => {
    const handleDomainEvent = (event) => {
      const requested = event?.detail?.domain;
      if (!requested) return;
      setActiveTab("projects");
      setProjectDomain(requested);
      setShowAllProjects(true);
    };
    window.addEventListener("portfolioFilterDomain", handleDomainEvent);
    return () => window.removeEventListener("portfolioFilterDomain", handleDomainEvent);
  }, []);

  const domainCounts = useMemo(() => {
    const counts = { all: projects.length, ai_devops: 0, iot: 0, enterprise: 0 };
    for (const p of projects) {
      const d = getProjectDomains(p);
      if (d.has("ai_devops")) counts.ai_devops += 1;
      if (d.has("iot")) counts.iot += 1;
      if (d.has("enterprise")) counts.enterprise += 1;
    }
    return counts;
  }, [projects]);

  const filteredProjects = useMemo(() => {
    if (projectDomain === "all") return projects;
    return projects.filter((p) => getProjectDomains(p).has(projectDomain));
  }, [projects, projectDomain]);

  const displayedProjects = showAllProjects
    ? filteredProjects
    : filteredProjects.slice(0, initialItems);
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
      className="relative z-10 py-20 lg:py-24 border-t border-slate-700/50"
    >
      <div className="max-w-6xl mx-auto px-6">
        <div className="mb-10 max-w-2xl">
          <p className="font-mono text-xs text-[#38BDF8] mb-2">Selected work</p>
          <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#F8FAFC]">
            Portfolio showcase
          </h2>
          <p className="mt-3 text-base text-[#94A3B8]">
            Production systems across AI infrastructure, IoT &amp; Digital Twin, and enterprise platforms.
          </p>
        </div>

        {/* Main view tabs */}
        <div
          role="tablist"
          aria-label="Portfolio sections"
          className="flex items-center gap-1 border-b border-slate-700/50 mb-6 overflow-x-auto"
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
                  className={`w-4 h-4 ${selected ? "text-[#38BDF8]" : "text-[#94A3B8]"}`}
                  strokeWidth={1.5}
                />
                <span>{label}</span>
                <span className="font-mono tabular-nums text-xs text-[#94A3B8]">
                  {tabCounts[id]}
                </span>
                <span
                  className={`absolute left-0 right-0 bottom-0 h-0.5 bg-[#38BDF8] transition-opacity duration-150 ${
                    selected ? "opacity-100" : "opacity-0"
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Projects panel with architecture domain filter tabs */}
        {activeTab === "projects" && (
          <div
            role="tabpanel"
            id="portfolio-panel-projects"
            aria-labelledby="portfolio-tab-projects"
            className="space-y-6"
          >
            <div
              className="flex flex-wrap items-center gap-2"
              role="group"
              aria-label="Filter projects by architecture domain"
            >
              {PROJECT_DOMAINS.map((dom) => {
                const active = projectDomain === dom.id;
                return (
                  <button
                    key={dom.id}
                    type="button"
                    onClick={() => {
                      setProjectDomain(dom.id);
                      setShowAllProjects(false);
                    }}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors duration-150 ${
                      active
                        ? "bg-[#0284C7] text-white"
                        : "bg-[#111827] border border-slate-700/50 text-[#CBD5E1] hover:border-[#38BDF8]/50 hover:text-[#F8FAFC]"
                    }`}
                  >
                    <span>{dom.label}</span>
                    <span
                      className={`font-mono tabular-nums text-[11px] ${
                        active ? "text-sky-100" : "text-[#94A3B8]"
                      }`}
                    >
                      {domainCounts[dom.id]}
                    </span>
                  </button>
                );
              })}
            </div>

            {displayedProjects.length === 0 ? (
              <div className="rounded-xl bg-[#111827] border border-slate-700/50 p-12 text-center space-y-3">
                <p className="text-sm text-[#94A3B8]">
                  {projects.length === 0
                    ? "No projects published yet."
                    : "No projects match this architecture domain."}
                </p>
                {projectDomain !== "all" && (
                  <button
                    type="button"
                    onClick={() => setProjectDomain("all")}
                    className="text-xs font-medium text-[#38BDF8] hover:underline"
                  >
                    Show all projects
                  </button>
                )}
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

            {filteredProjects.length > initialItems && (
              <div className="pt-2">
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
              <div className="rounded-xl bg-[#111827] border border-slate-700/50 p-12 text-center text-sm text-[#94A3B8]">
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
                    className="h-28 rounded-xl bg-[#111827] border border-slate-700/50"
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
