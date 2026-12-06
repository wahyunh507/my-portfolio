import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ExternalLink,
  Github,
  Code2,
  ChevronRight,
  Layers,
  CheckCircle2,
  FolderGit2,
} from "lucide-react";
import Swal from "sweetalert2";
import { supabase } from "../supabase";
import { toSlug } from "../utils/slug";

const handleGithubClick = (githubLink) => {
  if (!githubLink || githubLink === "Private" || githubLink === "#") {
    Swal.fire({
      icon: "info",
      title: "Private repository",
      text: "The source code for this project is private.",
      confirmButtonText: "Close",
      confirmButtonColor: "#0284C7",
      background: "#1E293B",
      color: "#F8FAFC",
    });
    return false;
  }
  return true;
};

const ProjectDetails = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    let cancelled = false;

    const loadProject = async () => {
      const storedProjects = JSON.parse(localStorage.getItem("projects") || "[]");
      let found = storedProjects.find((p) => toSlug(p.Title) === slug);

      if (!found) {
        const { data } = await supabase.from("projects").select("*");
        if (Array.isArray(data)) {
          localStorage.setItem("projects", JSON.stringify(data));
          found = data.find((p) => toSlug(p.Title) === slug);
        }
      }

      if (cancelled) return;
      if (found) {
        setProject({
          ...found,
          Features: Array.isArray(found.Features) ? found.Features : [],
          TechStack: Array.isArray(found.TechStack) ? found.TechStack : [],
        });
      } else {
        setNotFound(true);
      }
    };

    loadProject();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (notFound) {
    return (
      <div className="min-h-screen bg-[#0F172A] flex items-center justify-center px-6">
        <div className="text-center space-y-4 max-w-md">
          <h1 className="text-2xl font-semibold text-[#F8FAFC]">Project not found</h1>
          <p className="text-sm text-[#94A3B8]">
            This project may have been moved or removed.
          </p>
          <button
            type="button"
            onClick={() => navigate("/")}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-medium transition-colors duration-150"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
            Back to portfolio
          </button>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-[#0F172A] flex items-center justify-center px-6">
        <div className="text-center space-y-4">
          <div className="w-8 h-8 mx-auto border-2 border-[#475569] border-t-[#0284C7] rounded-full animate-spin" />
          <p className="text-sm text-[#94A3B8]">Loading project details...</p>
        </div>
      </div>
    );
  }

  const projectUrl = `/project/${toSlug(project.Title)}`;

  return (
    <>
      <Helmet>
        <title>{project.Title} — Wahyu Nur Hidayat</title>
        <meta
          name="description"
          content={
            project.Description
              ? project.Description.slice(0, 155)
              : `${project.Title} by Wahyu Nur Hidayat`
          }
        />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href={projectUrl} />
        <meta property="og:title" content={`${project.Title} — Wahyu Nur Hidayat`} />
        <meta property="og:description" content={project.Description?.slice(0, 155)} />
        <meta property="og:type" content="website" />
        {project.Img && <meta property="og:image" content={project.Img} />}
      </Helmet>

      <div className="relative z-10 min-h-screen bg-[#0F172A] py-10 md:py-16">
        <div className="max-w-6xl mx-auto px-6">
          {/* Breadcrumb */}
          <div className="flex items-center gap-3 mb-10">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#1E293B] hover:bg-[#334155] border border-[#475569] text-sm font-medium text-[#F8FAFC] transition-colors duration-150"
            >
              <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
              <span>Back</span>
            </button>
            <div className="flex items-center gap-1.5 text-sm text-[#94A3B8] min-w-0">
              <span>Projects</span>
              <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0" strokeWidth={1.5} />
              <span className="text-[#F8FAFC] truncate">{project.Title}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left details */}
            <div className="lg:col-span-6 space-y-8">
              <div>
                <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#F8FAFC] leading-tight">
                  {project.Title}
                </h1>
                {project.Description && (
                  <p className="mt-4 text-base text-[#CBD5E1] leading-relaxed">
                    {project.Description}
                  </p>
                )}
              </div>

              {/* Compact metric pair */}
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-xl bg-[#1E293B] border border-[#475569]/50 p-4">
                  <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
                    <Code2 className="w-4 h-4 text-[#BAE6FD]" strokeWidth={1.5} />
                    <span>Technologies</span>
                  </div>
                  <p className="mt-2 font-mono tabular-nums text-2xl font-medium text-[#F8FAFC]">
                    {project.TechStack.length}
                  </p>
                </div>
                <div className="rounded-xl bg-[#1E293B] border border-[#475569]/50 p-4">
                  <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
                    <Layers className="w-4 h-4 text-[#BAE6FD]" strokeWidth={1.5} />
                    <span>Key features</span>
                  </div>
                  <p className="mt-2 font-mono tabular-nums text-2xl font-medium text-[#F8FAFC]">
                    {project.Features.length}
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-wrap gap-3">
                {project.Link && (
                  <a
                    href={project.Link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 h-11 px-5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-medium transition-colors duration-150"
                  >
                    <ExternalLink className="w-4 h-4" strokeWidth={1.5} />
                    <span>Live demo</span>
                  </a>
                )}

                {project.Github && (
                  <a
                    href={project.Github === "Private" ? "#" : project.Github}
                    target={project.Github === "Private" ? undefined : "_blank"}
                    rel={project.Github === "Private" ? undefined : "noopener noreferrer"}
                    onClick={(e) => {
                      if (!handleGithubClick(project.Github)) e.preventDefault();
                    }}
                    className="inline-flex items-center gap-2 h-11 px-5 rounded-lg bg-[#1E293B] hover:bg-[#334155] border border-[#475569] text-[#F8FAFC] text-sm font-medium transition-colors duration-150"
                  >
                    <Github className="w-4 h-4 text-[#BAE6FD]" strokeWidth={1.5} />
                    <span>Source code</span>
                  </a>
                )}
              </div>

              {/* Tech stack */}
              <div className="space-y-3">
                <h2 className="text-base font-medium text-[#F8FAFC]">
                  Technologies used
                </h2>
                {project.TechStack.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {project.TechStack.map((tech, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1.5 rounded-md bg-[#1E293B] border border-[#475569]/50 font-mono text-xs text-[#CBD5E1]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-[#64748B]">No technologies listed.</p>
                )}
              </div>
            </div>

            {/* Right preview + key features */}
            <div className="lg:col-span-6 space-y-6">
              <div className="rounded-xl overflow-hidden bg-[#1E293B] border border-[#475569]/50">
                {project.Img ? (
                  <img
                    src={project.Img}
                    alt={project.Title}
                    className="w-full h-auto object-cover"
                  />
                ) : (
                  <div className="aspect-[16/9] flex items-center justify-center text-[#64748B]">
                    <FolderGit2 className="w-10 h-10" strokeWidth={1.5} />
                  </div>
                )}
              </div>

              <div className="rounded-xl bg-[#1E293B] border border-[#475569]/50 p-6 space-y-4">
                <h2 className="text-base font-medium text-[#F8FAFC]">Key features</h2>
                {project.Features.length > 0 ? (
                  <ul className="space-y-3">
                    {project.Features.map((feature, index) => (
                      <li key={index} className="flex items-start gap-3 text-sm text-[#CBD5E1]">
                        <CheckCircle2
                          className="w-4 h-4 text-[#0D9488] shrink-0 mt-0.5"
                          strokeWidth={1.5}
                        />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-[#64748B]">No features listed.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ProjectDetails;
