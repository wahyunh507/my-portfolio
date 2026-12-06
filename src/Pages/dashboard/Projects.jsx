import { useEffect, useState } from "react";
import { supabase } from "../../supabase";
import {
  Plus,
  Trash2,
  Upload,
  FolderGit2,
  X,
  ImageIcon,
  ExternalLink,
  Github,
  Pencil,
} from "lucide-react";

const Card = ({ children, className = "" }) => (
  <div
    className={`rounded-2xl bg-[#1E293B] border border-[#475569]/50 h-full ${className}`}
  >
    {children}
  </div>
);

const InputField = ({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  required = false,
}) => (
  <div className="space-y-1.5">
    <label className="block text-sm font-medium text-[#CBD5E1]">{label}</label>
    <input
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      required={required}
      className="w-full h-10 rounded-lg bg-[#0F172A] border border-[#475569]/60 px-3.5 text-sm text-[#F8FAFC] placeholder-[#64748B] outline-none focus:border-[#0284C7] transition-colors duration-150"
    />
  </div>
);

const SkeletonCard = () => (
  <div className="rounded-2xl bg-[#1E293B] border border-[#475569]/40 p-4 flex flex-col gap-3">
    <div className="w-full aspect-[16/9] bg-[#0F172A] rounded-xl" />
    <div className="h-4 bg-[#0F172A] rounded w-2/3" />
    <div className="h-3 bg-[#0F172A] rounded w-full" />
    <div className="h-3 bg-[#0F172A] rounded w-4/5" />
  </div>
);

const ProjectCard = ({ project, onDelete, onEdit }) => {
  const [imgLoaded, setImgLoaded] = useState(false);

  return (
    <Card>
      <div className="p-4 flex flex-col h-full">
        {project.Img && (
          <div className="w-full aspect-[16/9] rounded-xl mb-4 border border-[#475569]/40 overflow-hidden bg-[#0F172A]">
            <img
              src={project.Img}
              alt={project.Title}
              onLoad={() => setImgLoaded(true)}
              className={`w-full h-full object-cover transition-opacity duration-200 ${
                imgLoaded ? "opacity-100" : "opacity-0"
              }`}
            />
          </div>
        )}
        <h3 className="font-medium text-[#F8FAFC] text-sm mb-1">
          {project.Title}
        </h3>
        {project.Description && (
          <p className="text-[#94A3B8] text-xs mb-3 line-clamp-2 leading-relaxed">
            {project.Description}
          </p>
        )}
        {project.TechStack?.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-3">
            {project.TechStack.map((t) => (
              <span
                key={t}
                className="px-2 py-0.5 rounded bg-[#0F172A] border border-[#475569]/50 font-mono text-[11px] text-[#CBD5E1]"
              >
                {t}
              </span>
            ))}
          </div>
        )}
        <div className="mt-auto flex items-center justify-between gap-2 pt-3 border-t border-[#475569]/40">
          <div className="flex gap-1.5">
            {project.Link && (
              <a
                href={project.Link}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Open live URL"
                className="p-1.5 rounded-lg border border-[#475569]/60 text-[#94A3B8] hover:text-[#F8FAFC] hover:border-[#64748B] transition-colors duration-150"
              >
                <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} />
              </a>
            )}
            {project.Github && (
              <a
                href={project.Github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Open GitHub repository"
                className="p-1.5 rounded-lg border border-[#475569]/60 text-[#94A3B8] hover:text-[#F8FAFC] hover:border-[#64748B] transition-colors duration-150"
              >
                <Github className="w-3.5 h-3.5" strokeWidth={1.5} />
              </a>
            )}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => onEdit(project)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#475569]/60 text-[#BAE6FD] hover:bg-[#0F172A] text-xs font-medium transition-colors duration-150"
            >
              <Pencil className="w-3 h-3" strokeWidth={1.5} /> Edit
            </button>
            <button
              type="button"
              onClick={() => onDelete(project.id)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-500/30 text-red-300 hover:bg-red-500/10 text-xs font-medium transition-colors duration-150"
            >
              <Trash2 className="w-3 h-3" strokeWidth={1.5} /> Delete
            </button>
          </div>
        </div>
      </div>
    </Card>
  );
};

const Modal = ({ title, onClose, children }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
    <div
      className="absolute inset-0 bg-[#0F172A]/80 backdrop-blur-sm"
      onClick={onClose}
    />
    <div
      className="relative z-10 w-full max-w-2xl rounded-2xl bg-[#1E293B] border border-[#475569]/60 flex flex-col overflow-hidden"
      style={{ maxHeight: "calc(100vh - 32px)" }}
    >
      <div className="flex items-center justify-between px-6 py-4 border-b border-[#475569]/40 shrink-0">
        <h2 className="text-base font-medium text-[#F8FAFC]">{title}</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="p-1.5 rounded-lg text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#0F172A] transition-colors duration-150"
        >
          <X className="w-4 h-4" strokeWidth={1.5} />
        </button>
      </div>
      <div className="overflow-y-auto flex-1">{children}</div>
    </div>
  </div>
);

const ProjectForm = ({
  initial,
  onSubmit,
  onCancel,
  submitLabel = "Save project",
  uploading,
}) => {
  const [form, setForm] = useState({
    Title: initial?.Title || "",
    Description: initial?.Description || "",
    TechStack: Array.isArray(initial?.TechStack)
      ? initial.TechStack.join(", ")
      : initial?.TechStack || "",
    Features: Array.isArray(initial?.Features)
      ? initial.Features.join(", ")
      : initial?.Features || "",
    Link: initial?.Link || "",
    Github: initial?.Github || "",
  });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(initial?.Img || null);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleFileChange = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(form, file);
      }}
      className="p-6 space-y-4"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <InputField
            label="Project title"
            value={form.Title}
            onChange={set("Title")}
            placeholder="Fiyansa HR Attendance System"
            required
          />
        </div>

        <div className="sm:col-span-2 space-y-1.5">
          <label className="block text-sm font-medium text-[#CBD5E1]">
            Description
          </label>
          <textarea
            value={form.Description}
            onChange={set("Description")}
            placeholder="Describe what this project does and its measurable impact"
            rows={3}
            className="w-full rounded-lg bg-[#0F172A] border border-[#475569]/60 px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder-[#64748B] outline-none focus:border-[#0284C7] transition-colors duration-150 resize-y"
          />
        </div>

        <InputField
          label="Tech stack (comma separated)"
          value={form.TechStack}
          onChange={set("TechStack")}
          placeholder="Flutter, Laravel, Metabase"
        />
        <InputField
          label="Key features (comma separated)"
          value={form.Features}
          onChange={set("Features")}
          placeholder="Face recognition, Shift management, Payroll"
        />
        <InputField
          label="Live URL"
          value={form.Link}
          onChange={set("Link")}
          placeholder="https://yourproject.com"
        />
        <InputField
          label="GitHub URL"
          value={form.Github}
          onChange={set("Github")}
          placeholder="https://github.com/username/repo"
        />

        <div className="sm:col-span-2 space-y-1.5">
          <span className="block text-sm font-medium text-[#CBD5E1]">
            Project image
          </span>
          <label className="flex items-center gap-4 w-full bg-[#0F172A] border border-dashed border-[#475569] rounded-xl px-4 py-4 cursor-pointer hover:border-[#0284C7] transition-colors duration-150">
            {preview ? (
              <img
                src={preview}
                className="h-16 w-24 object-cover rounded-lg border border-[#475569]/50"
                alt="Preview"
              />
            ) : (
              <div className="w-24 h-16 rounded-lg bg-[#1E293B] flex items-center justify-center border border-[#475569]/50">
                <ImageIcon className="w-5 h-5 text-[#64748B]" strokeWidth={1.5} />
              </div>
            )}
            <div>
              <p className="text-sm text-[#F8FAFC]">
                {preview ? "Change image" : "Click to upload image"}
              </p>
              <p className="text-xs text-[#64748B] mt-0.5">PNG, JPG, WebP</p>
            </div>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="h-10 px-4 rounded-lg border border-[#475569]/60 text-sm text-[#CBD5E1] hover:text-[#F8FAFC] hover:bg-[#0F172A] transition-colors duration-150"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={uploading}
          className="inline-flex items-center gap-2 h-10 px-5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-medium transition-colors duration-150 disabled:opacity-50"
        >
          {uploading ? (
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <Upload className="w-4 h-4" strokeWidth={1.5} />
          )}
          <span>{uploading ? "Saving..." : submitLabel}</span>
        </button>
      </div>
    </form>
  );
};

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [editProject, setEditProject] = useState(null);
  const [uploading, setUploading] = useState(false);

  const fetchProjects = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("projects")
      .select("*")
      .order("created_at", { ascending: false });
    setProjects(data || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const uploadImage = async (f) => {
    const fileName = `${Date.now()}-${f.name}`;
    await supabase.storage.from("project-images").upload(fileName, f);
    const { data } = supabase.storage
      .from("project-images")
      .getPublicUrl(fileName);
    return data.publicUrl;
  };

  const handleCreate = async (form, file) => {
    setUploading(true);
    let imgUrl = "";
    if (file) imgUrl = await uploadImage(file);
    await supabase.from("projects").insert({
      Title: form.Title,
      Description: form.Description,
      Img: imgUrl,
      TechStack: form.TechStack.split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      Features: form.Features.split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      Link: form.Link,
      Github: form.Github,
    });
    setShowCreate(false);
    setUploading(false);
    fetchProjects();
  };

  const handleEdit = async (form, file) => {
    setUploading(true);
    let imgUrl = editProject.Img || "";
    if (file) imgUrl = await uploadImage(file);
    await supabase
      .from("projects")
      .update({
        Title: form.Title,
        Description: form.Description,
        Img: imgUrl,
        TechStack: form.TechStack.split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        Features: form.Features.split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        Link: form.Link,
        Github: form.Github,
      })
      .eq("id", editProject.id);
    setEditProject(null);
    setUploading(false);
    fetchProjects();
  };

  const deleteProject = async (id) => {
    if (!confirm("Delete this project?")) return;
    await supabase.from("projects").delete().eq("id", id);
    fetchProjects();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#1E293B] border border-[#475569]/60 flex items-center justify-center">
            <FolderGit2 className="w-4 h-4 text-[#BAE6FD]" strokeWidth={1.5} />
          </div>
          <div>
            <h1 className="text-xl font-semibold text-[#F8FAFC]">Projects</h1>
            <p className="font-mono tabular-nums text-xs text-[#94A3B8]">
              {loading ? "Loading..." : `${projects.length} total`}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowCreate(true)}
          className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-medium transition-colors duration-150 shrink-0"
        >
          <Plus className="w-4 h-4" strokeWidth={1.5} />
          <span>New project</span>
        </button>
      </div>

      {showCreate && (
        <Modal title="Add project" onClose={() => setShowCreate(false)}>
          <ProjectForm
            onSubmit={handleCreate}
            onCancel={() => setShowCreate(false)}
            submitLabel="Save project"
            uploading={uploading}
          />
        </Modal>
      )}

      {editProject && (
        <Modal title="Edit project" onClose={() => setEditProject(null)}>
          <ProjectForm
            initial={editProject}
            onSubmit={handleEdit}
            onCancel={() => setEditProject(null)}
            submitLabel="Update project"
            uploading={uploading}
          />
        </Modal>
      )}

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : projects.length === 0 ? (
        <Card>
          <div className="p-14 text-center">
            <FolderGit2
              className="w-8 h-8 text-[#64748B] mx-auto mb-3"
              strokeWidth={1.5}
            />
            <p className="text-sm text-[#94A3B8]">
              No projects yet. Create your first project entry.
            </p>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onDelete={deleteProject}
              onEdit={setEditProject}
            />
          ))}
        </div>
      )}
    </div>
  );
}
