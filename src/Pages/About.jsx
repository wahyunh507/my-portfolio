import { useEffect, useState, memo, useMemo, useCallback } from "react";
import { FileText, ExternalLink, ArrowUpRight } from "lucide-react";
import Swal from "sweetalert2";
import { usePortfolioSettings } from "../hooks/usePortfolioSettings";
import SettingsSkeleton from "../components/SettingsSkeleton";

const CV_FILE_NAME = "CV_Wahyu_Nur_Hidayat.pdf";

const downloadCv = async (url) => {
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error("Fetch failed");
    const blob = await response.blob();
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = CV_FILE_NAME;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(objectUrl);
  } catch {
    window.open(url, "_blank", "noopener,noreferrer");
  }
};

const notifyCvUnavailable = () => {
  Swal.fire({
    toast: true,
    position: "top-end",
    icon: "info",
    title: "CV is being updated. Please check back soon.",
    showConfirmButton: false,
    timer: 3500,
    timerProgressBar: true,
    background: "#111827",
    color: "#F8FAFC",
  });
};

const ProfilePortrait = memo(({ src, loading, name }) => {
  const initials =
    (name || "")
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0].toUpperCase())
      .join("") || "WN";

  return (
    <div className="flex justify-center lg:justify-end">
      <div className="w-64 h-64 sm:w-72 sm:h-72 rounded-2xl overflow-hidden border border-slate-700/50 bg-[#111827] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)]">
        {loading ? (
          <div className="w-full h-full bg-[#111827]" />
        ) : src ? (
          <img
            src={src}
            alt={name || "Profile portrait"}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-[#111827] text-[#38BDF8]">
            <span className="font-mono text-5xl font-medium tracking-tight select-none">
              {initials}
            </span>
            <span className="mt-2 font-mono text-xs text-[#94A3B8]">
              PENS · Surabaya
            </span>
          </div>
        )}
      </div>
    </div>
  );
});
ProfilePortrait.displayName = "ProfilePortrait";

const StatCard = memo(({ value, label, note, href, highlight = false }) => (
  <a
    href={href}
    className="group flex flex-col justify-between rounded-xl bg-[#111827] border border-slate-700/50 hover:border-[#38BDF8]/50 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] p-6 transition-colors duration-150"
  >
    <div className="flex items-start justify-between gap-4">
      <span className="text-sm font-medium text-[#CBD5E1]">{label}</span>
      <ArrowUpRight
        className="w-4 h-4 text-[#94A3B8] group-hover:text-[#38BDF8] transition-colors duration-150 shrink-0"
        strokeWidth={1.5}
      />
    </div>
    <div className="mt-5">
      <p
        className={`font-mono tabular-nums text-3xl font-medium ${
          highlight ? "text-[#FB923C]" : "text-[#F8FAFC]"
        }`}
      >
        {value}
      </p>
      <p className="mt-1 text-xs text-[#94A3B8]">{note}</p>
    </div>
  </a>
));
StatCard.displayName = "StatCard";

const AboutPage = () => {
  const { settings, loading } = usePortfolioSettings();

  const handleDownloadCv = useCallback(() => {
    if (settings.cv_url) downloadCv(settings.cv_url);
    else notifyCvUnavailable();
  }, [settings.cv_url]);

  const handlePreviewCv = useCallback(() => {
    if (settings.cv_url) window.open(settings.cv_url, "_blank", "noopener,noreferrer");
    else notifyCvUnavailable();
  }, [settings.cv_url]);

  const [stats, setStats] = useState({
    totalProjects: 0,
    totalCertificates: 0,
    yearExperience: 0,
  });

  useEffect(() => {
    const updateStats = () => {
      const storedProjects = JSON.parse(localStorage.getItem("projects") || "[]");
      const storedCertificates = JSON.parse(localStorage.getItem("certificates") || "[]");

      const startDate = new Date("2023-07-01");
      const today = new Date();
      const years = Math.max(
        1,
        today.getFullYear() -
          startDate.getFullYear() -
          (today < new Date(today.getFullYear(), startDate.getMonth(), startDate.getDate())
            ? 1
            : 0)
      );

      setStats({
        totalProjects: storedProjects.length,
        totalCertificates: storedCertificates.length,
        yearExperience: years,
      });
    };

    updateStats();
    window.addEventListener("storage", updateStats);
    window.addEventListener("portfolioDataUpdated", updateStats);

    return () => {
      window.removeEventListener("storage", updateStats);
      window.removeEventListener("portfolioDataUpdated", updateStats);
    };
  }, []);

  const publicationsCount = settings.publications_json?.length || 5;
  const certCount = Math.max(
    stats.totalCertificates,
    settings.certifications_json?.length || 0
  );

  const statsData = useMemo(
    () => [
      {
        value: Math.max(stats.totalProjects, 7),
        label: "End-to-end systems",
        note: "AI infra, Digital Twin, IoT, and ERP",
        href: "#Portofolio",
        highlight: true,
      },
      {
        value: publicationsCount,
        label: "Indexed publications",
        note: "IEEE, ICAMIMIA, and SINTA research",
        href: "#resume-publications",
      },
      {
        value: certCount,
        label: "Certifications",
        note: "MTCNA, AWS, Alibaba Cloud, KEMENAKER",
        href: "#resume-certifications",
      },
      {
        value: `${stats.yearExperience}+`,
        label: "Years of experience",
        note: "Product leadership, research, and engineering",
        href: "#Resume",
      },
    ],
    [stats.totalProjects, publicationsCount, certCount, stats.yearExperience]
  );

  return (
    <section
      id="About"
      className="relative z-10 py-20 lg:py-24 border-t border-slate-700/50"
      itemScope
      itemType="https://schema.org/Person"
    >
      <div className="max-w-6xl mx-auto px-6">
        <div className="mb-12 max-w-2xl">
          <p className="font-mono text-xs text-[#38BDF8] mb-2">Profile</p>
          <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#F8FAFC]">
            About
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-4">
              <h3 className="text-xl font-medium text-[#F8FAFC]" itemProp="name">
                {loading ? (
                  <span className="inline-block h-7 w-56 bg-[#111827] rounded-md" />
                ) : (
                  settings.hero_title
                )}
              </h3>
              <div className="text-base text-[#CBD5E1] leading-relaxed">
                {loading ? (
                  <SettingsSkeleton lines={5} />
                ) : (
                  <p>{settings.about_text}</p>
                )}
              </div>
            </div>

            {/* Technical focus callout */}
            <div className="rounded-xl bg-[#111827] border border-slate-700/50 border-l-2 border-l-[#38BDF8] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] px-5 py-4">
              <p className="font-mono text-xs text-[#38BDF8] mb-1">Current focus</p>
              <p className="text-sm text-[#CBD5E1] leading-relaxed">
                On-premise AI agent orchestration with OpenClaw, Digital Twin infrastructure
                for smart buildings, and full-stack enterprise systems at Funa.id and PT Fiyansa Mulya.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={handleDownloadCv}
                className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-lg bg-[#F97316] hover:bg-[#FB923C] text-[#0B1120] text-sm font-semibold transition-colors duration-150"
              >
                <FileText className="w-4 h-4" strokeWidth={1.75} />
                <span>Download CV</span>
              </button>
              <button
                type="button"
                onClick={handlePreviewCv}
                className="inline-flex items-center justify-center gap-2 h-11 px-4 rounded-lg bg-[#111827] hover:bg-[#1E293B] border border-slate-700/60 hover:border-[#38BDF8]/50 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] text-[#F8FAFC] text-sm font-medium transition-colors duration-150"
              >
                <ExternalLink className="w-4 h-4 text-[#38BDF8]" strokeWidth={1.5} />
                <span>Preview CV</span>
              </button>
              <a
                href="#Portofolio"
                className="inline-flex items-center gap-1.5 px-2 py-2 text-sm font-medium text-[#38BDF8] hover:underline underline-offset-4"
              >
                <span>Browse projects</span>
                <ArrowUpRight className="w-4 h-4" strokeWidth={1.5} />
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <ProfilePortrait
              src={settings.profile_image_url}
              loading={loading}
              name={settings.hero_title}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-14">
          {statsData.map((stat) => (
            <StatCard key={stat.label} {...stat} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default memo(AboutPage);
