import { useEffect, useState } from "react";
import { supabase } from "../../supabase";
import Swal from "sweetalert2";
import {
  Settings as SettingsIcon,
  Plus,
  Trash2,
  Save,
  Upload,
  ImageIcon,
  FileText,
  Palette,
  MonitorPlay,
} from "lucide-react";
import CyberHeroIllustration from "../../components/CyberHeroIllustration";
import { DEFAULT_HERO_CONFIG } from "../../hooks/usePortfolioSettings";

const BUCKET = "portfolio-assets";

const SWAL_THEME = {
  confirmButtonColor: "#0284C7",
  background: "#1E293B",
  color: "#F8FAFC",
};

const Card = ({ children, className = "" }) => (
  <div
    className={`rounded-2xl bg-[#1E293B] border border-[#475569]/50 ${className}`}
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
  rows,
}) => (
  <div className="space-y-1.5">
    <label className="block text-sm font-medium text-[#CBD5E1]">{label}</label>
    {rows ? (
      <textarea
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        rows={rows}
        className="w-full rounded-lg bg-[#0F172A] border border-[#475569]/60 px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder-[#64748B] outline-none focus:border-[#0284C7] transition-colors duration-150 resize-y min-h-[100px]"
      />
    ) : (
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        className="w-full h-10 rounded-lg bg-[#0F172A] border border-[#475569]/60 px-3.5 text-sm text-[#F8FAFC] placeholder-[#64748B] outline-none focus:border-[#0284C7] transition-colors duration-150"
      />
    )}
  </div>
);

const emptySkill = () => ({ icon: "", language: "" });

const MAX_IMAGE_SIZE = 2 * 1024 * 1024;
const MAX_PDF_SIZE = 5 * 1024 * 1024;
const MAX_FAVICON_SIZE = 1 * 1024 * 1024;
const MAX_HERO_SIZE = 4 * 1024 * 1024;
const MAX_HERO_GIF_SIZE = 15 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const ALLOWED_HERO_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const HERO_EXT_BY_TYPE = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};
const FAVICON_EXT_BY_TYPE = {
  "image/png": "png",
  "image/svg+xml": "svg",
  "image/x-icon": "ico",
  "image/vnd.microsoft.icon": "ico",
};
const FAVICON_TYPE_BY_EXT = {
  png: "image/png",
  svg: "image/svg+xml",
  ico: "image/x-icon",
};

const uploadToStorage = async (file, path) => {
  const { error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload(path, file, {
      upsert: true,
      contentType: file.type,
    });
  if (uploadError) throw uploadError;
  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
  return data.publicUrl;
};

export default function Settings() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingProfile, setUploadingProfile] = useState(false);
  const [uploadingCv, setUploadingCv] = useState(false);
  const [uploadingFavicon, setUploadingFavicon] = useState(false);
  const [uploadingHero, setUploadingHero] = useState(false);
  const [form, setForm] = useState({
    hero_title: "",
    hero_subtitle: "",
    about_text: "",
    email: "",
    github_url: "",
    linkedin_url: "",
    profile_image_url: "",
    cv_url: "",
    favicon_url: "",
    hero_illustration_url: "",
    hero_visual_config: { ...DEFAULT_HERO_CONFIG },
    skills: [emptySkill()],
  });

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const fetchSettings = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("portfolio_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle();

    if (error) {
      Swal.fire({ icon: "error", title: "Load failed", text: error.message, ...SWAL_THEME });
    } else if (data) {
      setForm({
        hero_title: data.hero_title || "",
        hero_subtitle: data.hero_subtitle || "",
        about_text: data.about_text || "",
        email: data.email || "",
        github_url: data.github_url || "",
        linkedin_url: data.linkedin_url || "",
        profile_image_url: data.profile_image_url || "",
        cv_url: data.cv_url || "",
        favicon_url: data.favicon_url || "",
        hero_illustration_url: data.hero_illustration_url || "",
        hero_visual_config: {
          ...DEFAULT_HERO_CONFIG,
          ...(data.hero_visual_config || {}),
        },
        skills:
          Array.isArray(data.skills_json) && data.skills_json.length
            ? data.skills_json
            : [emptySkill()],
      });
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const updateSkill = (index, field, value) => {
    setForm((f) => ({
      ...f,
      skills: f.skills.map((s, i) => (i === index ? { ...s, [field]: value } : s)),
    }));
  };

  const addSkill = () =>
    setForm((f) => ({ ...f, skills: [...f.skills, emptySkill()] }));

  const removeSkill = (index) =>
    setForm((f) => ({
      ...f,
      skills: f.skills.length > 1 ? f.skills.filter((_, i) => i !== index) : f.skills,
    }));

  const handleProfileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      Swal.fire({ icon: "warning", title: "Invalid file", text: "Please select a JPEG, PNG, or WebP image.", ...SWAL_THEME });
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      Swal.fire({ icon: "warning", title: "File too large", text: "Profile photo must be under 2MB.", ...SWAL_THEME });
      return;
    }
    setUploadingProfile(true);
    try {
      const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
      const publicUrl = await uploadToStorage(file, `profile/avatar.${ext}`);
      setForm((f) => ({ ...f, profile_image_url: publicUrl }));
      Swal.fire({ icon: "success", title: "Photo uploaded", text: "Click Save settings to publish.", timer: 2000, timerProgressBar: true, ...SWAL_THEME });
    } catch (err) {
      Swal.fire({ icon: "error", title: "Upload failed", text: err.message, ...SWAL_THEME });
    } finally {
      setUploadingProfile(false);
      e.target.value = "";
    }
  };

  const handleCvUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== "application/pdf") {
      Swal.fire({ icon: "warning", title: "Invalid file", text: "Please select a PDF file.", ...SWAL_THEME });
      return;
    }
    if (file.size > MAX_PDF_SIZE) {
      Swal.fire({ icon: "warning", title: "File too large", text: "CV must be under 5MB.", ...SWAL_THEME });
      return;
    }
    setUploadingCv(true);
    try {
      const publicUrl = await uploadToStorage(file, "cv/CV_Wahyu_Nur_Hidayat.pdf");
      setForm((f) => ({ ...f, cv_url: publicUrl }));
      Swal.fire({ icon: "success", title: "CV uploaded", text: "Click Save settings to publish.", timer: 2000, timerProgressBar: true, ...SWAL_THEME });
    } catch (err) {
      Swal.fire({ icon: "error", title: "Upload failed", text: err.message, ...SWAL_THEME });
    } finally {
      setUploadingCv(false);
      e.target.value = "";
    }
  };

  const handleFaviconUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const ext = file.name.split(".").pop().toLowerCase();
    const mimeType = FAVICON_TYPE_BY_EXT[ext];
    if (!FAVICON_EXT_BY_TYPE[file.type] && !mimeType) {
      Swal.fire({ icon: "warning", title: "Invalid file", text: "Please select a PNG, SVG, or ICO file.", ...SWAL_THEME });
      return;
    }
    if (file.size > MAX_FAVICON_SIZE) {
      Swal.fire({ icon: "warning", title: "File too large", text: "Favicon must be under 1MB.", ...SWAL_THEME });
      return;
    }
    setUploadingFavicon(true);
    try {
      const useExt = FAVICON_EXT_BY_TYPE[file.type] || ext;
      const publicUrl = await uploadToStorage(file, `favicon/favicon_custom.${useExt}`);
      setForm((f) => ({ ...f, favicon_url: publicUrl }));
      Swal.fire({ icon: "success", title: "Favicon uploaded", text: "Click Save settings to publish.", timer: 2000, timerProgressBar: true, ...SWAL_THEME });
    } catch (err) {
      Swal.fire({ icon: "error", title: "Upload failed", text: err.message, ...SWAL_THEME });
    } finally {
      setUploadingFavicon(false);
      e.target.value = "";
    }
  };

  const handleHeroUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!ALLOWED_HERO_TYPES.includes(file.type)) {
      Swal.fire({ icon: "warning", title: "Invalid file", text: "Please select a JPEG, PNG, WebP, or GIF image.", ...SWAL_THEME });
      return;
    }
    const isGif = file.type === "image/gif";
    const maxHeroSize = isGif ? MAX_HERO_GIF_SIZE : MAX_HERO_SIZE;
    if (file.size > maxHeroSize) {
      Swal.fire({ icon: "warning", title: "File too large", text: isGif ? "Animated GIF must be under 15MB." : "Static image must be under 4MB.", ...SWAL_THEME });
      return;
    }
    setUploadingHero(true);
    try {
      const ext = HERO_EXT_BY_TYPE[file.type] || "png";
      const publicUrl = await uploadToStorage(file, `hero/dashboard_illustration.${ext}`);
      setForm((f) => ({ ...f, hero_illustration_url: publicUrl }));
      Swal.fire({ icon: "success", title: "Illustration uploaded", text: "Click Save settings to publish.", timer: 2000, timerProgressBar: true, ...SWAL_THEME });
    } catch (err) {
      Swal.fire({ icon: "error", title: "Upload failed", text: err.message, ...SWAL_THEME });
    } finally {
      setUploadingHero(false);
      e.target.value = "";
    }
  };

  const updateHeroConfig = (field, value) =>
    setForm((f) => ({
      ...f,
      hero_visual_config: { ...f.hero_visual_config, [field]: value },
    }));

  const setHeroMode = (mode) =>
    setForm((f) => ({
      ...f,
      hero_visual_config: { ...f.hero_visual_config, mode },
    }));

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);

    const skills_json = form.skills.filter((s) => s.icon.trim() || s.language.trim());

    const { error } = await supabase
      .from("portfolio_settings")
      .update({
        hero_title: form.hero_title,
        hero_subtitle: form.hero_subtitle,
        about_text: form.about_text,
        email: form.email,
        github_url: form.github_url,
        linkedin_url: form.linkedin_url,
        profile_image_url: form.profile_image_url || null,
        cv_url: form.cv_url || null,
        favicon_url: form.favicon_url || null,
        hero_illustration_url: form.hero_illustration_url || null,
        hero_visual_config: { ...DEFAULT_HERO_CONFIG, ...form.hero_visual_config },
        skills_json,
        updated_at: new Date().toISOString(),
      })
      .eq("id", 1);

    setSaving(false);

    if (error) {
      Swal.fire({ icon: "error", title: "Save failed", text: error.message, ...SWAL_THEME });
      return;
    }

    Swal.fire({
      title: "Settings saved",
      text: "Portfolio settings have been updated.",
      icon: "success",
      timer: 2000,
      timerProgressBar: true,
      ...SWAL_THEME,
    });
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 bg-[#1E293B] rounded-lg" />
        <div className="h-64 bg-[#1E293B] rounded-2xl border border-[#475569]/40" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-lg bg-[#1E293B] border border-[#475569]/60 flex items-center justify-center">
          <SettingsIcon className="w-4 h-4 text-[#BAE6FD]" strokeWidth={1.5} />
        </div>
        <div>
          <h1 className="text-xl font-semibold text-[#F8FAFC]">General settings</h1>
          <p className="text-sm text-[#94A3B8]">
            Manage hero copy, bio, skills, contact links, assets, and hero visual mode.
          </p>
        </div>
      </div>

      <Card>
        <form onSubmit={handleSave} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <InputField
              label="Hero title (name)"
              value={form.hero_title}
              onChange={set("hero_title")}
              placeholder="Wahyu Nur Hidayat"
              required
            />
            <InputField
              label="Hero subtitle (roles)"
              value={form.hero_subtitle}
              onChange={set("hero_subtitle")}
              placeholder="AI Product & Project Manager | AI Engineer"
              required
            />
          </div>
          <p className="text-xs text-[#94A3B8] -mt-2">
            Separate multiple rotating phrases with <code className="text-[#BAE6FD]">|</code>.
          </p>

          <InputField
            label="About summary"
            value={form.about_text}
            onChange={set("about_text")}
            placeholder="Your professional summary"
            rows={5}
            required
          />

          {/* Profile Photo, CV & Favicon */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-5 border-t border-[#475569]/40">
            <div className="space-y-3">
              <span className="text-sm font-medium text-[#CBD5E1] flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-[#BAE6FD]" strokeWidth={1.5} />
                Profile photo
              </span>
              <div className="flex items-center gap-3">
                <div className="w-16 h-16 rounded-xl overflow-hidden border border-[#475569]/60 bg-[#0F172A] shrink-0">
                  {form.profile_image_url ? (
                    <img
                      src={form.profile_image_url}
                      alt="Profile preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[#64748B]">
                      <ImageIcon className="w-6 h-6" strokeWidth={1.5} />
                    </div>
                  )}
                </div>
                <label className="flex-1 cursor-pointer">
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleProfileUpload}
                    className="hidden"
                    disabled={uploadingProfile}
                  />
                  <div className="flex items-center justify-center gap-2 h-10 px-3 rounded-lg border border-dashed border-[#475569] bg-[#0F172A] text-xs font-medium text-[#CBD5E1] hover:border-[#0284C7] hover:text-[#F8FAFC] transition-colors duration-150">
                    <Upload className="w-4 h-4" strokeWidth={1.5} />
                    {uploadingProfile ? "Uploading..." : "Upload photo"}
                  </div>
                  <p className="text-xs text-[#64748B] mt-1">JPEG / PNG / WebP · max 2 MB</p>
                </label>
              </div>
              {form.profile_image_url && (
                <p className="font-mono text-[11px] text-[#64748B] truncate">
                  {form.profile_image_url}
                </p>
              )}
            </div>

            <div className="space-y-3">
              <span className="text-sm font-medium text-[#CBD5E1] flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#BAE6FD]" strokeWidth={1.5} />
                CV document (PDF)
              </span>
              <label className="block cursor-pointer">
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  onChange={handleCvUpload}
                  className="hidden"
                  disabled={uploadingCv}
                />
                <div className="flex items-center justify-center gap-2 h-10 px-3 rounded-lg border border-dashed border-[#475569] bg-[#0F172A] text-xs font-medium text-[#CBD5E1] hover:border-[#0284C7] hover:text-[#F8FAFC] transition-colors duration-150">
                  <Upload className="w-4 h-4" strokeWidth={1.5} />
                  {uploadingCv ? "Uploading..." : form.cv_url ? "Replace CV" : "Upload CV"}
                </div>
                <p className="text-xs text-[#64748B] mt-1">PDF · max 5 MB</p>
              </label>
              {form.cv_url ? (
                <a
                  href={form.cv_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-[11px] text-[#BAE6FD] hover:underline decoration-[#2563EB] truncate block"
                >
                  {form.cv_url}
                </a>
              ) : (
                <p className="text-xs text-[#64748B]">
                  No CV uploaded yet. Public download displays an update notice.
                </p>
              )}
            </div>

            <div className="space-y-3">
              <span className="text-sm font-medium text-[#CBD5E1] flex items-center gap-2">
                <Palette className="w-4 h-4 text-[#BAE6FD]" strokeWidth={1.5} />
                Browser favicon
              </span>
              <div className="flex items-center gap-3">
                <div className="w-16 h-16 rounded-xl overflow-hidden border border-[#475569]/60 bg-[#0F172A] shrink-0 flex items-center justify-center">
                  {form.favicon_url ? (
                    <img
                      src={form.favicon_url}
                      alt="Favicon preview"
                      className="w-9 h-9 object-contain"
                    />
                  ) : (
                    <Palette className="w-6 h-6 text-[#64748B]" strokeWidth={1.5} />
                  )}
                </div>
                <label className="flex-1 cursor-pointer">
                  <input
                    type="file"
                    accept=".png,.svg,.ico,image/png,image/svg+xml,image/x-icon"
                    onChange={handleFaviconUpload}
                    className="hidden"
                    disabled={uploadingFavicon}
                  />
                  <div className="flex items-center justify-center gap-2 h-10 px-3 rounded-lg border border-dashed border-[#475569] bg-[#0F172A] text-xs font-medium text-[#CBD5E1] hover:border-[#0284C7] hover:text-[#F8FAFC] transition-colors duration-150">
                    <Upload className="w-4 h-4" strokeWidth={1.5} />
                    {uploadingFavicon
                      ? "Uploading..."
                      : form.favicon_url
                      ? "Replace favicon"
                      : "Upload favicon"}
                  </div>
                  <p className="text-xs text-[#64748B] mt-1">PNG / SVG / ICO · max 1 MB</p>
                </label>
              </div>
              {form.favicon_url && (
                <p className="font-mono text-[11px] text-[#64748B] truncate">
                  {form.favicon_url}
                </p>
              )}
            </div>
          </div>

          {/* Hero visual mode selector + live preview */}
          <div className="pt-5 border-t border-[#475569]/40 space-y-4">
            <div className="flex items-center gap-2">
              <MonitorPlay className="w-4 h-4 text-[#BAE6FD]" strokeWidth={1.5} />
              <span className="text-sm font-medium text-[#F8FAFC]">Hero visual mode</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                {
                  mode: "animated_dashboard",
                  label: "System schematic",
                  desc: "Live editable Digital Twin & DevOps diagram",
                },
                {
                  mode: "custom_upload",
                  label: "Custom upload",
                  desc: "Custom GIF, PNG, or WebP illustration",
                },
                {
                  mode: "template_gif",
                  label: "Template GIF",
                  desc: "Default Animation1.gif from /public",
                },
              ].map((opt) => {
                const active = form.hero_visual_config.mode === opt.mode;
                return (
                  <button
                    key={opt.mode}
                    type="button"
                    onClick={() => setHeroMode(opt.mode)}
                    className={`relative text-left px-4 py-3 rounded-xl border transition-colors duration-150 ${
                      active
                        ? "border-[#0284C7] bg-[#0F172A] text-[#F8FAFC]"
                        : "border-[#475569]/50 bg-[#0F172A]/40 text-[#94A3B8] hover:border-[#64748B] hover:text-[#F8FAFC]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-medium">{opt.label}</p>
                      {active && (
                        <span className="w-2 h-2 rounded-full bg-[#2563EB] shrink-0" />
                      )}
                    </div>
                    <p className="text-xs text-[#94A3B8] mt-1">{opt.desc}</p>
                  </button>
                );
              })}
            </div>

            {form.hero_visual_config.mode === "animated_dashboard" && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
                <div className="space-y-2">
                  <p className="text-xs font-mono text-[#94A3B8]">Live preview</p>
                  <CyberHeroIllustration config={form.hero_visual_config} />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 content-start">
                  <InputField
                    label="Title top"
                    value={form.hero_visual_config.title_top}
                    onChange={(e) => updateHeroConfig("title_top", e.target.value)}
                  />
                  <InputField
                    label="Status badge"
                    value={form.hero_visual_config.status_badge}
                    onChange={(e) => updateHeroConfig("status_badge", e.target.value)}
                  />
                  <InputField
                    label="DevOps title"
                    value={form.hero_visual_config.devops_title}
                    onChange={(e) => updateHeroConfig("devops_title", e.target.value)}
                  />
                  <InputField
                    label="DevOps subtitle"
                    value={form.hero_visual_config.devops_subtitle}
                    onChange={(e) => updateHeroConfig("devops_subtitle", e.target.value)}
                  />
                  <InputField
                    label="IoT title"
                    value={form.hero_visual_config.iot_title}
                    onChange={(e) => updateHeroConfig("iot_title", e.target.value)}
                  />
                  <InputField
                    label="IoT chip"
                    value={form.hero_visual_config.iot_chip}
                    onChange={(e) => updateHeroConfig("iot_chip", e.target.value)}
                  />
                  <InputField
                    label="Throughput label"
                    value={form.hero_visual_config.throughput_label}
                    onChange={(e) => updateHeroConfig("throughput_label", e.target.value)}
                  />
                  <InputField
                    label="Brand watermark"
                    value={form.hero_visual_config.brand_watermark}
                    onChange={(e) => updateHeroConfig("brand_watermark", e.target.value)}
                  />
                  <InputField
                    label="Initials"
                    value={form.hero_visual_config.initials}
                    onChange={(e) => updateHeroConfig("initials", e.target.value)}
                  />
                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-[#CBD5E1]">
                      Animation speed
                    </label>
                    <select
                      value={form.hero_visual_config.animation_speed}
                      onChange={(e) => updateHeroConfig("animation_speed", e.target.value)}
                      className="w-full h-10 rounded-lg bg-[#0F172A] border border-[#475569]/60 px-3.5 text-sm text-[#F8FAFC] outline-none focus:border-[#0284C7] transition-colors duration-150"
                    >
                      <option value="slow">Slow</option>
                      <option value="normal">Normal</option>
                      <option value="fast">Fast</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {form.hero_visual_config.mode === "custom_upload" && (
              <div className="space-y-3">
                <label className="block cursor-pointer max-w-sm">
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={handleHeroUpload}
                    className="hidden"
                    disabled={uploadingHero}
                  />
                  <div className="flex items-center justify-center gap-2 h-10 px-4 rounded-lg border border-dashed border-[#475569] bg-[#0F172A] text-sm text-[#CBD5E1] hover:border-[#0284C7] hover:text-[#F8FAFC] transition-colors duration-150">
                    <Upload className="w-4 h-4" strokeWidth={1.5} />
                    {uploadingHero
                      ? "Uploading..."
                      : form.hero_illustration_url
                      ? "Replace illustration"
                      : "Upload illustration"}
                  </div>
                  <p className="text-xs text-[#64748B] mt-1">
                    GIF up to 15 MB · static images up to 4 MB
                  </p>
                </label>
                {form.hero_illustration_url ? (
                  <div className="max-w-sm rounded-xl border border-[#475569]/50 bg-[#0F172A] p-4">
                    <p className="font-mono text-xs text-[#94A3B8] mb-2">Preview</p>
                    <img
                      src={form.hero_illustration_url}
                      alt="Hero illustration preview"
                      className="w-full object-contain rounded-lg"
                    />
                    <p className="font-mono text-[11px] text-[#64748B] truncate mt-2">
                      {form.hero_illustration_url}
                    </p>
                  </div>
                ) : (
                  <p className="text-xs text-[#94A3B8]">
                    No custom illustration uploaded yet — Animation1.gif will be shown instead.
                  </p>
                )}
              </div>
            )}

            {form.hero_visual_config.mode === "template_gif" && (
              <p className="text-xs text-[#94A3B8]">
                Using default <code className="text-[#BAE6FD]">Animation1.gif</code> from /public.
              </p>
            )}
          </div>

          {/* Contact links */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-5 border-t border-[#475569]/40">
            <InputField
              label="Contact email"
              type="email"
              value={form.email}
              onChange={set("email")}
              placeholder="you@example.com"
            />
            <InputField
              label="GitHub URL"
              value={form.github_url}
              onChange={set("github_url")}
              placeholder="https://github.com/username"
            />
            <InputField
              label="LinkedIn URL"
              value={form.linkedin_url}
              onChange={set("linkedin_url")}
              placeholder="https://linkedin.com/in/username"
            />
          </div>

          {/* Tech stack skills */}
          <div className="space-y-3 pt-5 border-t border-[#475569]/40">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-[#F8FAFC]">Skills (tech stack)</span>
              <button
                type="button"
                onClick={addSkill}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0F172A] border border-[#475569]/60 text-xs font-medium text-[#BAE6FD] hover:border-[#0284C7] transition-colors duration-150"
              >
                <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
                Add skill
              </button>
            </div>
            <p className="text-xs text-[#94A3B8]">
              Icon filename matches a file in <code className="text-[#BAE6FD]">/public</code> (e.g. reactjs.svg), or leave blank for a monogram tile.
            </p>
            <div className="space-y-3">
              {form.skills.map((skill, index) => (
                <div key={index} className="flex gap-3 items-end">
                  <div className="flex-1">
                    <InputField
                      label="Icon file"
                      value={skill.icon}
                      onChange={(e) => updateSkill(index, "icon", e.target.value)}
                      placeholder="reactjs.svg"
                    />
                  </div>
                  <div className="flex-1">
                    <InputField
                      label="Technology"
                      value={skill.language}
                      onChange={(e) => updateSkill(index, "language", e.target.value)}
                      placeholder="React"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeSkill(index)}
                    aria-label="Remove skill"
                    className="h-10 px-3 rounded-lg border border-[#475569]/60 text-[#94A3B8] hover:text-red-300 hover:border-red-500/40 hover:bg-red-500/10 transition-colors duration-150"
                  >
                    <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={
                saving ||
                uploadingProfile ||
                uploadingCv ||
                uploadingFavicon ||
                uploadingHero
              }
              className="inline-flex items-center gap-2 h-10 px-5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-medium transition-colors duration-150 disabled:opacity-50"
            >
              <Save className="w-4 h-4" strokeWidth={1.5} />
              <span>{saving ? "Saving..." : "Save settings"}</span>
            </button>
          </div>
        </form>
      </Card>
    </div>
  );
}
