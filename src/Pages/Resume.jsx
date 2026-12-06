import { useEffect, useState, useMemo, useCallback, memo } from "react";
import {
  Briefcase,
  GraduationCap,
  BookOpen,
  Award,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  ArrowUpRight,
  Copy,
  Check,
  Filter,
} from "lucide-react";
import { supabase } from "../supabase";
import { usePortfolioSettings } from "../hooks/usePortfolioSettings";

const DEFAULT_EXPERIENCE = [
  {
    id: 1,
    title: "Founder",
    organization: "Funa.id (PT Funa Solusi Indonesia)",
    start_date: "July 2026",
    end_date: "Present",
    description:
      "Developing marketing automation, product management, customer relationship management, employee, client, and marketing systems.",
  },
  {
    id: 2,
    title: "Project Development Manager / Freelance PM",
    organization: "PT. Fiyansa Mulya",
    start_date: "September 2024",
    end_date: "Present",
    description:
      "- Manage the end-to-end development of an attendance app (Flutter) and admin website (Laravel): scope, schedule, backlog, user stories, and acceptance criteria.\n- Facilitate meetings (kick-off, sprint/stand-up, demo, UAT) and ensure stakeholder alignment until release.\n- Cross-team coordination (mobile, backend, QA, infrastructure) & partners; UAT + SOP; Metabase reporting integration and post-deployment issue follow-up.",
  },
  {
    id: 3,
    title: "Software Engineer (MagangHub KEMENAKER)",
    organization: "PT. Fiyansa Mulya",
    start_date: "December 2025",
    end_date: "June 2026",
    description:
      "- Selected for the government-backed MagangHub national internship program (Ministry of Manpower / KEMENAKER & SIAPkerja) and placed as a Software Engineer at PT. Fiyansa Mulya.\n- Contributing to end-to-end software engineering across mobile and backend systems, aligned with the company's HR and attendance product line.",
  },
  {
    id: 4,
    title: "Research Assistant & Sysadmin",
    organization: "Human-Centric Multimedia Laboratory, PENS",
    start_date: "June 2023",
    end_date: "Present",
    description:
      "- Assisting lecturers in research related to Immersive Technology (Digital Twin, IoT, ERP) and VR.\n- Writing publications on the conducted research, including conference papers and Scopus-indexed journals.",
  },
  {
    id: 5,
    title: "Mobile Application Developer",
    organization: "PT. GERAKAN EKONOMI INDONESIA MANDIRI",
    start_date: "July 2023",
    end_date: "December 2024",
    description:
      "- Built Flutter applications with Scoped Model state management.\n- Delivered production milestones within 2 months collaborating across agile engineering teams.\n- Implemented Clean Architecture principles to improve codebase maintainability.",
  },
  {
    id: 6,
    title: "Mobile & Smart System Developer Intern",
    organization: "PT. Travelana Mandiri",
    start_date: "July 2023",
    end_date: "January 2024",
    description:
      "- Development of Front-End Multi-platform User Interface for Company using Flutter Framework.\n- Development of an integrated Smart System with Digital Twin and the Internet of Things to control several smart devices such as lights, switches and also building monitoring with a smartphone application as a control tool.",
  },
];

const DEFAULT_EDUCATION = [
  {
    id: 1,
    degree: "Master's Degree in Applied Informatics and Computer Engineering",
    institution: "Politeknik Elektronika Negeri Surabaya",
    start_date: "July 2025",
    end_date: "Present",
    description:
      'Final Thesis: "Automated Provisioning Architecture for On-Premise AI Infrastructure Using Agentic Systems, Resource Context Protocol and Orchestration"\nSupervised by Sritrusta Sukaridhoto, S.T., Ph.D.; Dr. Idris Winarno, S.ST., M.Kom.; and Naufal Adi Satrio, S.Tr.T., M.Tr.Kom.',
  },
  {
    id: 2,
    degree: "Bachelor of Applied Science (BASc / D4) in Informatics and Computer Engineering",
    institution: "Politeknik Elektronika Negeri Surabaya",
    start_date: "May 2024",
    end_date: "May 2025",
    description:
      'GPA: 3.90/4.0\nFinal Project: "Development of a Mobile-based Attendance Monitoring System with Activity Detection and Report Visualization"\nSupervised by Arif Basofi, S.Kom., M.T.; Grezio Arifiyan Primajaya, S.Kom., M.Kom.; and Sritrusta Sukaridhoto, S.T., Ph.D.',
  },
  {
    id: 3,
    degree: "Diploma III (D3) in Informatics and Computer Engineering",
    institution: "Politeknik Elektronika Negeri Surabaya",
    start_date: "July 2021",
    end_date: "Sep 2024",
    description:
      'GPA: 3.39/4.0\nFinal Project: "Digital Twin Development In PENS Campus Building Infrastructure Management"\nSupervised by Arif Basofi, S.Kom., M.T.; Rosiyah Faradisa, S.Si., M.Si.; and Sritrusta Sukaridhoto, S.T., Ph.D.',
  },
];

const IMPACT_METRICS = [
  {
    value: "350+",
    label: "Active Users",
    sub: "Fiyansa HR Production",
    accent: "coral",
  },
  {
    value: "5",
    label: "Indexed Papers",
    sub: "IEEE & SINTA",
    accent: "sky",
  },
  {
    value: "3.90 / 4.0",
    label: "GPA",
    sub: "PENS Informatics",
    accent: "coral",
  },
  {
    value: "7+",
    label: "End-to-End Systems",
    sub: "AI Infra, IoT & ERP",
    accent: "sky",
  },
];

const DOMAIN_FILTERS = [
  { id: "all", label: "All" },
  { id: "product", label: "Product & Leadership" },
  { id: "ai_systems", label: "AI & Systems" },
  { id: "academic", label: "Academic & Research" },
];

const SECTION_LINKS = [
  { id: "resume-experience", label: "Experience", key: "experience" },
  { id: "resume-education", label: "Education", key: "education" },
  { id: "resume-publications", label: "Publications", key: "publications" },
  { id: "resume-honors", label: "Honors", key: "honors" },
  { id: "resume-certifications", label: "Certifications", key: "certifications" },
];

function classifyExperienceDomains(item) {
  const text = `${item.title} ${item.organization} ${item.description || ""}`.toLowerCase();
  const domains = new Set();
  if (/founder|project.*manager|freelance pm|product|backlog|uat|stakeholder/.test(text)) {
    domains.add("product");
  }
  if (/software engineer|sysadmin|mobile|flutter|laravel|iot|digital twin|automation|smart system/.test(text)) {
    domains.add("ai_systems");
  }
  if (/research|laborator|pens|publication|scopus|immersive/.test(text)) {
    domains.add("academic");
  }
  if (domains.size === 0) domains.add("ai_systems");
  return domains;
}

function getExperienceBadges(item) {
  const text = `${item.title} ${item.organization}`.toLowerCase();
  const badges = [];
  if (/founder/.test(text)) {
    badges.push({ label: "Founder", tone: "coral" });
  }
  if (/fiyansa/.test(text) && /manager|freelance/.test(text)) {
    badges.push({ label: "350+ DAU", tone: "coral" });
    badges.push({ label: "Product & QA", tone: "sky" });
  }
  if (/maganghub|kemenaker/.test(text)) {
    badges.push({ label: "KEMENAKER MagangHub", tone: "coral" });
  }
  if (/research|human.?centric|multimedia/.test(text)) {
    badges.push({ label: "IEEE & Scopus", tone: "sky" });
  }
  if (/travelana/.test(text)) {
    badges.push({ label: "IoT & Digital Twin", tone: "sky" });
  }
  if (/gerakan ekonomi/.test(text)) {
    badges.push({ label: "Clean Architecture", tone: "sky" });
  }
  return badges;
}

function getRelatedProjectLink(item) {
  const text = `${item.title} ${item.organization}`.toLowerCase();
  if (/fiyansa/.test(text)) {
    return {
      label: "Fiyansa HR & ERP",
      domain: "enterprise",
    };
  }
  if (/research|human.?centric|multimedia/.test(text)) {
    return {
      label: "Smart Campus & WebXR",
      domain: "iot",
    };
  }
  if (/funa/.test(text)) {
    return {
      label: "FunAsync Bot",
      domain: "ai_devops",
    };
  }
  if (/travelana/.test(text)) {
    return {
      label: "Smart IoT Systems",
      domain: "iot",
    };
  }
  return null;
}

function getEducationMeta(item) {
  const text = `${item.degree} ${item.description || ""}`;
  const badges = [];
  const gpaMatch = text.match(/GPA:\s*([0-9.]+\/[0-9.]+)/i);
  if (gpaMatch) {
    const isTopGpa = gpaMatch[1].startsWith("3.9");
    badges.push({
      label: `GPA ${gpaMatch[1]}`,
      tone: isTopGpa ? "coral" : "sky",
    });
  }
  if (/Master|MEng/i.test(item.degree)) {
    badges.push({ label: "On-Premise AI Thesis", tone: "sky" });
  }
  return badges;
}

function parseLines(description) {
  if (!description) return [];
  return description
    .split(/\n+/)
    .map((line) => line.replace(/^[-•]\s*/, "").trim())
    .filter(Boolean);
}

function enrichPublication(pub) {
  const title = typeof pub === "string" ? pub : pub.title || "";
  const lower = title.toLowerCase();
  let venue = (typeof pub === "object" && pub.venue && pub.venue !== "Research Publication")
    ? pub.venue
    : "IEEE ICVEE";
  let year = (typeof pub === "object" && pub.year) ? pub.year : "2024";
  const domains = new Set(["academic"]);

  if (lower.includes("ambulans") || lower.includes("lalu lintas")) {
    venue = "JITEKI";
    year = "2024";
  } else if (lower.includes("smart attendance") || lower.includes("cleaning services")) {
    venue = "ICAMIMIA";
    year = "2025";
    domains.add("product");
    domains.add("ai_systems");
  } else if (lower.includes("supply chain") || lower.includes("lora")) {
    venue = "ICAMIMIA";
    year = "2025";
    domains.add("product");
    domains.add("ai_systems");
  } else if (lower.includes("digital twin") || lower.includes("jar testing")) {
    venue = "IEEE ICVEE";
    year = "2024";
    domains.add("ai_systems");
  }

  return {
    title,
    venue,
    year,
    domains,
    citation: `W. N. Hidayat, "${title}," ${venue}, ${year}.`,
  };
}

function classifyCredentialDomains(title, issuer) {
  const text = `${title} ${issuer}`.toLowerCase();
  const domains = new Set();
  if (/founder|entrepreneur|leadership|incubate|ekraftech|management/.test(text)) {
    domains.add("product");
  }
  if (/mtcna|aws|alibaba|cloud|software|web|support|tester|maganghub|mikrotik/.test(text)) {
    domains.add("ai_systems");
  }
  if (/final project|fpc|paper|science|olympiad|pens|its|uns|universitas/.test(text)) {
    domains.add("academic");
  }
  if (domains.size === 0) domains.add("ai_systems");
  return domains;
}

function isPrestigiousHonor(title, issuer) {
  return /top 50|1st place|top 1|ui incubate|fighter award/i.test(`${title} ${issuer}`);
}

const ExperienceCard = memo(({ item, onJumpProject }) => {
  const [expanded, setExpanded] = useState(false);
  const isCurrent = /present|now/i.test(item.end_date || "");
  const bullets = useMemo(() => parseLines(item.description), [item.description]);
  const badges = useMemo(() => getExperienceBadges(item), [item]);
  const relatedProject = useMemo(() => getRelatedProjectLink(item), [item]);

  const hasMore = bullets.length > 2;
  const visibleBullets = expanded ? bullets : bullets.slice(0, 2);

  return (
    <li className="relative pl-7 pb-6 last:pb-0 border-l border-[#38BDF8]/30">
      <span
        className={`absolute -left-[5.5px] top-6 w-2.5 h-2.5 rounded-full border-2 border-[#0B1120] ${
          isCurrent ? "bg-[#F97316]" : "bg-[#38BDF8]"
        }`}
        aria-hidden="true"
      />
      <div className="rounded-xl bg-[#111827] border border-slate-700/50 hover:border-slate-600/80 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] p-5 transition-colors duration-150">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h4 className="text-base font-medium text-[#F8FAFC] leading-snug">
              {item.title}
            </h4>
            <p className="text-sm text-[#38BDF8] mt-0.5">{item.organization}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="font-mono tabular-nums text-xs text-[#94A3B8]">
              {item.start_date} — {item.end_date}
            </span>
            {isCurrent && (
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#F97316]/10 border border-[#F97316]/30 font-mono text-[11px] text-[#FB923C]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#F97316]" />
                Present
              </span>
            )}
          </div>
        </div>

        {badges.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-3">
            {badges.map((b) => (
              <span
                key={b.label}
                className={`px-2 py-0.5 rounded font-mono text-[11px] border ${
                  b.tone === "coral"
                    ? "bg-[#F97316]/10 border-[#F97316]/30 text-[#FB923C]"
                    : "bg-[#0284C7]/15 border-[#38BDF8]/30 text-[#38BDF8]"
                }`}
              >
                {b.label}
              </span>
            ))}
          </div>
        )}

        {visibleBullets.length > 0 && (
          <ul className="mt-3.5 space-y-2 text-sm text-[#CBD5E1] leading-relaxed">
            {visibleBullets.map((line, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <span className="mt-2 w-1 h-1 rounded-full bg-[#38BDF8] shrink-0" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        )}

        {(hasMore || relatedProject) && (
          <div className="mt-4 pt-3 border-t border-slate-700/40 flex flex-wrap items-center justify-between gap-3">
            {hasMore ? (
              <button
                type="button"
                onClick={() => setExpanded((prev) => !prev)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#94A3B8] hover:text-[#F8FAFC] transition-colors duration-150"
              >
                {expanded ? (
                  <>
                    <ChevronUp className="w-3.5 h-3.5 text-[#38BDF8]" strokeWidth={1.5} />
                    <span>Show less</span>
                  </>
                ) : (
                  <>
                    <ChevronDown className="w-3.5 h-3.5 text-[#38BDF8]" strokeWidth={1.5} />
                    <span>Show full details ({bullets.length - 2} more)</span>
                  </>
                )}
              </button>
            ) : (
              <span />
            )}

            {relatedProject && (
              <button
                type="button"
                onClick={() => onJumpProject(relatedProject.domain)}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#38BDF8] hover:text-[#F8FAFC] transition-colors duration-150"
              >
                <span>Related project: {relatedProject.label}</span>
                <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.5} />
              </button>
            )}
          </div>
        )}
      </div>
    </li>
  );
});
ExperienceCard.displayName = "ExperienceCard";

const EducationCard = memo(({ item, isLatest }) => {
  const [expanded, setExpanded] = useState(false);
  const lines = useMemo(() => parseLines(item.description), [item.description]);
  const badges = useMemo(() => getEducationMeta(item), [item]);

  // Show thesis/final project headline cleanly, hide supervisors until expanded
  const detailLines = useMemo(
    () => lines.filter((l) => !/^GPA:/i.test(l)),
    [lines]
  );
  const hasCollapsible = detailLines.length > 0;

  return (
    <li className="relative pl-7 pb-6 last:pb-0 border-l border-[#38BDF8]/30">
      <span
        className={`absolute -left-[5.5px] top-6 w-2.5 h-2.5 rounded-full border-2 border-[#0B1120] ${
          isLatest ? "bg-[#F97316]" : "bg-[#38BDF8]"
        }`}
        aria-hidden="true"
      />
      <div className="rounded-xl bg-[#111827] border border-slate-700/50 hover:border-slate-600/80 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] p-5 transition-colors duration-150">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <span className="font-mono tabular-nums text-xs text-[#94A3B8]">
            {item.start_date} — {item.end_date}
          </span>
          {badges.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {badges.map((b) => (
                <span
                  key={b.label}
                  className={`px-2 py-0.5 rounded font-mono text-[11px] border ${
                    b.tone === "coral"
                      ? "bg-[#F97316]/10 border-[#F97316]/30 text-[#FB923C]"
                      : "bg-[#0284C7]/15 border-[#38BDF8]/30 text-[#38BDF8]"
                  }`}
                >
                  {b.label}
                </span>
              ))}
            </div>
          )}
        </div>

        <h4 className="text-base font-medium text-[#F8FAFC] leading-snug">
          {item.degree}
        </h4>
        <p className="text-sm text-[#38BDF8] mt-0.5">{item.institution}</p>

        {hasCollapsible && (
          <div className="mt-3.5">
            {expanded ? (
              <div className="space-y-2 text-sm text-[#CBD5E1] leading-relaxed pb-3">
                {detailLines.map((line, i) => (
                  <p key={i} className={i > 0 ? "text-xs text-[#94A3B8]" : ""}>
                    {line}
                  </p>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[#CBD5E1] line-clamp-2 leading-relaxed pb-3">
                {detailLines[0]}
              </p>
            )}

            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              className="inline-flex items-center gap-1.5 pt-2.5 border-t border-slate-700/40 w-full text-xs font-medium text-[#94A3B8] hover:text-[#F8FAFC] transition-colors duration-150"
            >
              {expanded ? (
                <>
                  <ChevronUp className="w-3.5 h-3.5 text-[#38BDF8]" strokeWidth={1.5} />
                  <span>Hide thesis &amp; supervisors</span>
                </>
              ) : (
                <>
                  <ChevronDown className="w-3.5 h-3.5 text-[#38BDF8]" strokeWidth={1.5} />
                  <span>Show full thesis &amp; supervisors</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </li>
  );
});
EducationCard.displayName = "EducationCard";

const TimelineSkeleton = () => (
  <div className="space-y-4">
    {Array.from({ length: 3 }).map((_, i) => (
      <div
        key={i}
        className="h-28 rounded-xl bg-[#111827] border border-slate-700/50"
      />
    ))}
  </div>
);

export default function Resume() {
  const { settings } = usePortfolioSettings();
  const [experience, setExperience] = useState([]);
  const [education, setEducation] = useState([]);
  const [loading, setLoading] = useState(true);
  const [domainFilter, setDomainFilter] = useState("all");
  const [activeSubSection, setActiveSubSection] = useState("resume-experience");
  const [copiedIdx, setCopiedIdx] = useState(null);
  const [toastMessage, setToastMessage] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const [expRes, eduRes] = await Promise.all([
        supabase
          .from("portfolio_experience")
          .select("*")
          .order("order_index", { ascending: true }),
        supabase
          .from("portfolio_education")
          .select("*")
          .order("order_index", { ascending: true }),
      ]);
      setExperience(expRes.data?.length ? expRes.data : DEFAULT_EXPERIENCE);
      setEducation(eduRes.data?.length ? eduRes.data : DEFAULT_EDUCATION);
      setLoading(false);
    };
    fetchData();
  }, []);

  // Track active sub-section inside #Resume for sticky navigator highlighting
  useEffect(() => {
    const ids = SECTION_LINKS.map((s) => s.id);
    const elements = ids.map((id) => document.getElementById(id)).filter(Boolean);
    if (!elements.length) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target?.id) {
          setActiveSubSection(visible[0].target.id);
        }
      },
      { rootMargin: "-140px 0px -55% 0px", threshold: 0.05 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [loading]);

  const enrichedPublications = useMemo(
    () => (settings.publications_json || []).map(enrichPublication),
    [settings.publications_json]
  );

  const normalizedHonors = useMemo(
    () =>
      (settings.honors_json || []).map((item) => {
        const title = typeof item === "string" ? item : item.title || "";
        const issuer = typeof item === "string" ? "" : item.issuer || "";
        return {
          title,
          issuer,
          prestigious: isPrestigiousHonor(title, issuer),
          domains: classifyCredentialDomains(title, issuer),
        };
      }),
    [settings.honors_json]
  );

  const normalizedCerts = useMemo(
    () =>
      (settings.certifications_json || []).map((item) => {
        const title = typeof item === "string" ? item : item.title || "";
        const issuer = typeof item === "string" ? "" : item.issuer || "";
        return {
          title,
          issuer,
          domains: classifyCredentialDomains(title, issuer),
        };
      }),
    [settings.certifications_json]
  );

  const filteredExperience = useMemo(() => {
    if (domainFilter === "all") return experience;
    return experience.filter((item) =>
      classifyExperienceDomains(item).has(domainFilter)
    );
  }, [experience, domainFilter]);

  const filteredPublications = useMemo(() => {
    if (domainFilter === "all") return enrichedPublications;
    return enrichedPublications.filter((pub) => pub.domains.has(domainFilter));
  }, [enrichedPublications, domainFilter]);

  const filteredHonors = useMemo(() => {
    if (domainFilter === "all") return normalizedHonors;
    return normalizedHonors.filter((h) => h.domains.has(domainFilter));
  }, [normalizedHonors, domainFilter]);

  const filteredCerts = useMemo(() => {
    if (domainFilter === "all") return normalizedCerts;
    return normalizedCerts.filter((c) => c.domains.has(domainFilter));
  }, [normalizedCerts, domainFilter]);

  const sectionCounts = {
    experience: filteredExperience.length,
    education: education.length,
    publications: filteredPublications.length,
    honors: filteredHonors.length,
    certifications: filteredCerts.length,
  };

  const scrollToSubSection = useCallback((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - 160;
    window.scrollTo({ top, behavior: "smooth" });
    setActiveSubSection(id);
  }, []);

  const handleJumpToProjectDomain = useCallback((domain) => {
    window.dispatchEvent(
      new CustomEvent("portfolioFilterDomain", { detail: { domain } })
    );
    const target = document.getElementById("Portofolio");
    if (target) {
      const top = target.getBoundingClientRect().top + window.scrollY - 72;
      window.scrollTo({ top, behavior: "smooth" });
    }
  }, []);

  const handleCopyCitation = useCallback(async (citation, idx) => {
    try {
      await navigator.clipboard.writeText(citation);
      setCopiedIdx(idx);
      setToastMessage("Citation copied to clipboard");
      setTimeout(() => setCopiedIdx(null), 2000);
      setTimeout(() => setToastMessage(""), 2600);
    } catch {
      setToastMessage("Unable to access clipboard");
      setTimeout(() => setToastMessage(""), 2400);
    }
  }, []);

  return (
    <section
      id="Resume"
      className="relative z-10 py-20 lg:py-24 border-t border-slate-700/50"
    >
      <div className="max-w-6xl mx-auto px-6 space-y-10">
        {/* Header */}
        <div className="max-w-2xl">
          <p className="font-mono text-xs text-[#38BDF8] mb-2">Track record</p>
          <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#F8FAFC]">
            Resume &amp; credentials
          </h2>
          <p className="mt-3 text-base text-[#94A3B8]">
            Verified engineering impact, leadership roles, academic research, and certifications.
          </p>
        </div>

        {/* 1. Executive Impact Bento Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {IMPACT_METRICS.map((metric) => (
            <div
              key={metric.label}
              className="rounded-xl bg-[#111827] border border-slate-700/50 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] p-5"
            >
              <p
                className={`font-mono tabular-nums text-2xl sm:text-3xl font-semibold ${
                  metric.accent === "coral" ? "text-[#FB923C]" : "text-[#38BDF8]"
                }`}
              >
                {metric.value}
              </p>
              <p className="mt-2 text-sm font-medium text-[#F8FAFC]">
                {metric.label}
              </p>
              <p className="mt-0.5 text-xs text-[#94A3B8]">{metric.sub}</p>
            </div>
          ))}
        </div>

        {/* 2. Sticky Section Navigator & Domain Filter */}
        <div className="sticky top-[68px] z-30 rounded-xl bg-[#111827]/95 backdrop-blur-md border border-slate-700/50 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] px-4 py-3 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Section jump links */}
            <nav
              aria-label="Resume sections"
              className="flex items-center gap-1 overflow-x-auto pb-0.5 sm:pb-0"
            >
              {SECTION_LINKS.map((sec) => {
                const active = activeSubSection === sec.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => scrollToSubSection(sec.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors duration-150 ${
                      active
                        ? "bg-[#1E293B] border border-[#38BDF8]/40 text-[#F8FAFC]"
                        : "text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#1E293B]/60 border border-transparent"
                    }`}
                  >
                    <span>{sec.label}</span>
                    <span
                      className={`font-mono tabular-nums text-[11px] ${
                        active ? "text-[#38BDF8]" : "text-[#64748B]"
                      }`}
                    >
                      {sectionCounts[sec.key]}
                    </span>
                  </button>
                );
              })}
            </nav>

            {/* Domain filter pills */}
            <div
              className="flex flex-wrap items-center gap-1.5"
              role="group"
              aria-label="Filter resume by domain"
            >
              <span className="inline-flex items-center gap-1 text-[11px] font-mono text-[#94A3B8] mr-1">
                <Filter className="w-3 h-3 text-[#38BDF8]" strokeWidth={1.5} />
                Domain
              </span>
              {DOMAIN_FILTERS.map((f) => {
                const active = domainFilter === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setDomainFilter(f.id)}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors duration-150 ${
                      active
                        ? "bg-[#0284C7] text-white"
                        : "bg-[#0B1120] border border-slate-700/60 text-[#CBD5E1] hover:border-[#38BDF8]/50 hover:text-[#F8FAFC]"
                    }`}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 3. Structured Experience & Education Timelines */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 pt-2">
          <div id="resume-experience" className="lg:col-span-7 scroll-mt-40">
            <div className="flex items-center justify-between gap-2 mb-6">
              <div className="flex items-center gap-2.5">
                <Briefcase className="w-4 h-4 text-[#38BDF8]" strokeWidth={1.5} />
                <h3 className="text-lg font-medium text-[#F8FAFC]">Experience</h3>
                <span className="font-mono tabular-nums text-xs text-[#94A3B8]">
                  ({filteredExperience.length})
                </span>
              </div>
              {domainFilter !== "all" && (
                <button
                  type="button"
                  onClick={() => setDomainFilter("all")}
                  className="text-xs text-[#38BDF8] hover:underline"
                >
                  Reset filter
                </button>
              )}
            </div>

            {loading ? (
              <TimelineSkeleton />
            ) : filteredExperience.length === 0 ? (
              <div className="rounded-xl bg-[#111827] border border-slate-700/50 p-6 text-sm text-[#94A3B8]">
                No experience entries match this domain filter.
              </div>
            ) : (
              <ol className="ml-1.5">
                {filteredExperience.map((item) => (
                  <ExperienceCard
                    key={item.id}
                    item={item}
                    onJumpProject={handleJumpToProjectDomain}
                  />
                ))}
              </ol>
            )}
          </div>

          <div id="resume-education" className="lg:col-span-5 scroll-mt-40">
            <div className="flex items-center gap-2.5 mb-6">
              <GraduationCap className="w-4 h-4 text-[#38BDF8]" strokeWidth={1.5} />
              <h3 className="text-lg font-medium text-[#F8FAFC]">Education</h3>
              <span className="font-mono tabular-nums text-xs text-[#94A3B8]">
                ({education.length})
              </span>
            </div>

            {loading ? (
              <TimelineSkeleton />
            ) : (
              <ol className="ml-1.5">
                {education.map((item, idx) => (
                  <EducationCard key={item.id} item={item} isLatest={idx === 0} />
                ))}
              </ol>
            )}
          </div>
        </div>

        {/* 4. Research Publications with Venue Badges & Copy Citation */}
        <div
          id="resume-publications"
          className="pt-10 border-t border-slate-700/50 space-y-5 scroll-mt-40"
        >
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2.5">
              <BookOpen className="w-4 h-4 text-[#38BDF8]" strokeWidth={1.5} />
              <h3 className="text-lg font-medium text-[#F8FAFC]">
                Research publications
              </h3>
              <span className="font-mono tabular-nums text-xs text-[#94A3B8]">
                ({filteredPublications.length})
              </span>
            </div>
            <span className="font-mono text-xs text-[#94A3B8]">
              IEEE ICVEE · ICAMIMIA · JITEKI
            </span>
          </div>

          {filteredPublications.length === 0 ? (
            <div className="rounded-xl bg-[#111827] border border-slate-700/50 p-6 text-sm text-[#94A3B8]">
              No publications match this domain filter.
            </div>
          ) : (
            <ol className="space-y-3">
              {filteredPublications.map((pub, idx) => {
                const isCopied = copiedIdx === idx;
                return (
                  <li
                    key={pub.title}
                    className="rounded-xl bg-[#111827] border border-slate-700/50 hover:border-slate-600/80 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors duration-150"
                  >
                    <div className="flex items-start gap-4 min-w-0">
                      <span className="font-mono tabular-nums text-xs text-[#94A3B8] pt-1 shrink-0">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <div className="min-w-0 space-y-2">
                        <p className="text-sm sm:text-[15px] font-medium text-[#F8FAFC] leading-snug">
                          {pub.title}
                        </p>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-[#0284C7]/15 border border-[#38BDF8]/30 font-mono text-[11px] text-[#38BDF8]">
                            {pub.venue}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-[#1E293B] border border-slate-700/60 font-mono tabular-nums text-[11px] text-[#CBD5E1]">
                            {pub.year}
                          </span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleCopyCitation(pub.citation, idx)}
                      className={`inline-flex items-center justify-center gap-1.5 h-8 px-3 rounded-lg border text-xs font-medium shrink-0 transition-colors duration-150 ${
                        isCopied
                          ? "bg-[#F97316]/15 border-[#F97316]/40 text-[#FB923C]"
                          : "bg-[#1E293B] hover:bg-slate-700/80 border-slate-700/60 text-[#CBD5E1] hover:text-[#F8FAFC]"
                      }`}
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-3.5 h-3.5" strokeWidth={1.75} />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-[#38BDF8]" strokeWidth={1.5} />
                          <span>Copy citation</span>
                        </>
                      )}
                    </button>
                  </li>
                );
              })}
            </ol>
          )}
        </div>

        {/* 5. Honors & Awards (2-Column Responsive Grid) */}
        <div
          id="resume-honors"
          className="pt-10 border-t border-slate-700/50 space-y-5 scroll-mt-40"
        >
          <div className="flex items-center gap-2.5">
            <Award className="w-4 h-4 text-[#FB923C]" strokeWidth={1.5} />
            <h3 className="text-lg font-medium text-[#F8FAFC]">Honors &amp; awards</h3>
            <span className="font-mono tabular-nums text-xs text-[#94A3B8]">
              ({filteredHonors.length})
            </span>
          </div>

          {filteredHonors.length === 0 ? (
            <div className="rounded-xl bg-[#111827] border border-slate-700/50 p-6 text-sm text-[#94A3B8]">
              No honors match this domain filter.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredHonors.map((item, idx) => (
                <div
                  key={`${item.title}-${idx}`}
                  className="rounded-xl bg-[#111827] border border-slate-700/50 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] p-4 flex items-start justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      {item.prestigious && (
                        <span
                          className="w-1.5 h-1.5 rounded-full bg-[#F97316] shrink-0"
                          aria-hidden="true"
                        />
                      )}
                      <p className="text-sm font-medium text-[#F8FAFC] leading-snug">
                        {item.title}
                      </p>
                    </div>
                    {item.issuer && (
                      <p className="mt-1.5 text-xs text-[#94A3B8]">{item.issuer}</p>
                    )}
                  </div>
                  {item.prestigious && (
                    <span className="px-2 py-0.5 rounded bg-[#F97316]/10 border border-[#F97316]/30 font-mono text-[11px] text-[#FB923C] shrink-0">
                      Highlight
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 6. Certifications (2-Column Responsive Grid) */}
        <div
          id="resume-certifications"
          className="pt-10 border-t border-slate-700/50 space-y-5 scroll-mt-40"
        >
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-[#38BDF8]" strokeWidth={1.5} />
            <h3 className="text-lg font-medium text-[#F8FAFC]">Certifications</h3>
            <span className="font-mono tabular-nums text-xs text-[#94A3B8]">
              ({filteredCerts.length})
            </span>
          </div>

          {filteredCerts.length === 0 ? (
            <div className="rounded-xl bg-[#111827] border border-slate-700/50 p-6 text-sm text-[#94A3B8]">
              No certifications match this domain filter.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {filteredCerts.map((cert, idx) => (
                <div
                  key={`${cert.title}-${idx}`}
                  className="rounded-xl bg-[#111827] border border-slate-700/50 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] px-4 py-3.5 flex items-center justify-between gap-3"
                >
                  <span className="text-sm font-medium text-[#F8FAFC] leading-snug">
                    {cert.title}
                  </span>
                  {cert.issuer && (
                    <span className="px-2 py-0.5 rounded bg-[#1E293B] border border-slate-700/60 font-mono text-[11px] text-[#38BDF8] shrink-0">
                      {cert.issuer}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Subtle non-blocking toast for Copy Citation */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1E293B] border border-[#38BDF8]/40 shadow-lg text-sm text-[#F8FAFC]"
        >
          <Check className="w-4 h-4 text-[#FB923C]" strokeWidth={1.75} />
          <span>{toastMessage}</span>
        </div>
      )}
    </section>
  );
}
