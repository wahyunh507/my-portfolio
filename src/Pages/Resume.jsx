import { useEffect, useState, memo } from "react";
import { Briefcase, GraduationCap, BookOpen, Award, ShieldCheck } from "lucide-react";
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
      "- Built Flutter applications with Clean Architecture and Scoped Model state management in agile engineering sprints.",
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

const TimelineItem = memo(({ title, subtitle, period, description, isActive }) => (
  <li className="relative pl-6 pb-8 last:pb-0 border-l border-[#475569]/50">
    <span
      className={`absolute -left-[5px] top-1.5 w-2.5 h-2.5 rounded-full border-2 border-[#0F172A] ${
        isActive ? "bg-[#0D9488]" : "bg-[#64748B]"
      }`}
      aria-hidden="true"
    />
    <div className="rounded-xl bg-[#1E293B] border border-[#475569]/40 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <span className="font-mono tabular-nums text-xs text-[#94A3B8]">
          {period}
        </span>
        {isActive && (
          <span className="px-2 py-0.5 rounded bg-[#0D9488]/15 border border-[#0D9488]/40 font-mono text-[11px] text-[#BAE6FD]">
            Current
          </span>
        )}
      </div>
      <h4 className="text-base font-medium text-[#F8FAFC] leading-snug">{title}</h4>
      <p className="text-sm text-[#BAE6FD] mt-0.5">{subtitle}</p>
      {description && (
        <p className="text-sm text-[#CBD5E1] mt-3 leading-relaxed whitespace-pre-line">
          {description}
        </p>
      )}
    </div>
  </li>
));
TimelineItem.displayName = "TimelineItem";

const TimelineSkeleton = () => (
  <div className="space-y-4">
    {Array.from({ length: 3 }).map((_, i) => (
      <div
        key={i}
        className="h-28 rounded-xl bg-[#1E293B] border border-[#475569]/30"
      />
    ))}
  </div>
);

export default function Resume() {
  const { settings } = usePortfolioSettings();
  const [experience, setExperience] = useState([]);
  const [education, setEducation] = useState([]);
  const [loading, setLoading] = useState(true);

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

  const publications = settings.publications_json || [];
  const certifications = settings.certifications_json || [];
  const honors = settings.honors_json || [];

  return (
    <section
      id="Resume"
      className="relative z-10 py-20 lg:py-24 border-t border-[#475569]/30"
    >
      <div className="max-w-6xl mx-auto px-6 space-y-16">
        <div className="max-w-2xl">
          <p className="font-mono text-xs text-[#BAE6FD] mb-2">Background</p>
          <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#F8FAFC]">
            Experience and education
          </h2>
          <p className="mt-3 text-base text-[#94A3B8]">
            Roles across product leadership, software engineering, and academic research.
          </p>
        </div>

        {/* Experience + Education timelines */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-7">
            <div className="flex items-center gap-2.5 mb-6">
              <Briefcase className="w-4 h-4 text-[#BAE6FD]" strokeWidth={1.5} />
              <h3 className="text-lg font-medium text-[#F8FAFC]">Experience</h3>
              <span className="font-mono tabular-nums text-xs text-[#64748B]">
                ({experience.length})
              </span>
            </div>
            {loading ? (
              <TimelineSkeleton />
            ) : (
              <ol className="ml-1.5">
                {experience.map((item) => {
                  const isCurrent = /present|now/i.test(item.end_date || "");
                  return (
                    <TimelineItem
                      key={item.id}
                      title={item.title}
                      subtitle={item.organization}
                      period={`${item.start_date} — ${item.end_date}`}
                      description={item.description}
                      isActive={isCurrent}
                    />
                  );
                })}
              </ol>
            )}
          </div>

          <div className="lg:col-span-5">
            <div className="flex items-center gap-2.5 mb-6">
              <GraduationCap className="w-4 h-4 text-[#BAE6FD]" strokeWidth={1.5} />
              <h3 className="text-lg font-medium text-[#F8FAFC]">Education</h3>
              <span className="font-mono tabular-nums text-xs text-[#64748B]">
                ({education.length})
              </span>
            </div>
            {loading ? (
              <TimelineSkeleton />
            ) : (
              <ol className="ml-1.5">
                {education.map((item, idx) => (
                  <TimelineItem
                    key={item.id}
                    title={item.degree}
                    subtitle={item.institution}
                    period={`${item.start_date} — ${item.end_date}`}
                    description={item.description}
                    isActive={idx === 0}
                  />
                ))}
              </ol>
            )}
          </div>
        </div>

        {/* Publications, Certifications & Honors */}
        {(publications.length > 0 || certifications.length > 0 || honors.length > 0) && (
          <div
            id="Publications"
            className="pt-12 border-t border-[#475569]/30 grid grid-cols-1 lg:grid-cols-12 gap-10"
          >
            {publications.length > 0 && (
              <div className="lg:col-span-7 space-y-5">
                <div className="flex items-center gap-2.5">
                  <BookOpen className="w-4 h-4 text-[#BAE6FD]" strokeWidth={1.5} />
                  <h3 className="text-lg font-medium text-[#F8FAFC]">
                    Research publications
                  </h3>
                  <span className="font-mono tabular-nums text-xs text-[#64748B]">
                    ({publications.length})
                  </span>
                </div>
                <ol className="divide-y divide-[#475569]/40 rounded-xl bg-[#1E293B] border border-[#475569]/40 overflow-hidden">
                  {publications.map((pub, idx) => {
                    const title = typeof pub === "string" ? pub : pub.title;
                    const meta = [pub.venue, pub.year].filter(Boolean).join(" · ");
                    return (
                      <li
                        key={idx}
                        className="flex items-start gap-4 px-5 py-4 hover:bg-[#334155]/30 transition-colors duration-150"
                      >
                        <span className="font-mono tabular-nums text-xs text-[#64748B] pt-0.5 shrink-0">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-[#F8FAFC] leading-snug">
                            {title}
                          </p>
                          {meta && (
                            <p className="mt-1 font-mono text-xs text-[#94A3B8]">
                              {meta}
                            </p>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>
            )}

            <div className="lg:col-span-5 space-y-8">
              {honors.length > 0 && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2.5">
                    <Award className="w-4 h-4 text-[#BAE6FD]" strokeWidth={1.5} />
                    <h3 className="text-lg font-medium text-[#F8FAFC]">
                      Honors and awards
                    </h3>
                  </div>
                  <ul className="space-y-3">
                    {honors.map((item, idx) => {
                      const title = typeof item === "string" ? item : item.title;
                      const issuer = typeof item === "string" ? "" : item.issuer;
                      return (
                        <li
                          key={idx}
                          className="rounded-xl bg-[#1E293B] border border-[#475569]/40 px-4 py-3.5"
                        >
                          <p className="text-sm font-medium text-[#F8FAFC]">{title}</p>
                          {issuer && (
                            <p className="mt-0.5 text-xs text-[#94A3B8]">{issuer}</p>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}

              {certifications.length > 0 && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className="w-4 h-4 text-[#BAE6FD]" strokeWidth={1.5} />
                    <h3 className="text-lg font-medium text-[#F8FAFC]">
                      Certifications
                    </h3>
                  </div>
                  <ul className="rounded-xl bg-[#1E293B] border border-[#475569]/40 divide-y divide-[#475569]/40">
                    {certifications.map((cert, idx) => {
                      const title = typeof cert === "string" ? cert : cert.title;
                      const issuer = typeof cert === "string" ? "" : cert.issuer;
                      return (
                        <li
                          key={idx}
                          className="flex items-center justify-between gap-3 px-4 py-3"
                        >
                          <span className="text-sm text-[#F8FAFC]">{title}</span>
                          {issuer && (
                            <span className="font-mono text-xs text-[#94A3B8] shrink-0">
                              {issuer}
                            </span>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
