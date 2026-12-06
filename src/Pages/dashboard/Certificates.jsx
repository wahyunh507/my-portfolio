import { useEffect, useState } from "react";
import { supabase } from "../../supabase";
import { Award, Upload, Trash2, ImageIcon, Plus } from "lucide-react";

const Card = ({ children, className = "" }) => (
  <div
    className={`rounded-2xl bg-[#1E293B] border border-[#475569]/50 h-full ${className}`}
  >
    {children}
  </div>
);

const SkeletonCard = () => (
  <div className="rounded-xl bg-[#1E293B] border border-[#475569]/40 overflow-hidden">
    <div className="w-full aspect-[16/11] bg-[#0F172A]" />
  </div>
);

const CertCard = ({ cert, onDelete }) => {
  const [imgLoaded, setImgLoaded] = useState(false);

  return (
    <div className="group relative rounded-xl bg-[#1E293B] border border-[#475569]/50 overflow-hidden">
      {!imgLoaded && <div className="w-full aspect-[16/11] bg-[#0F172A]" />}
      <img
        src={cert.Img}
        alt="Certificate"
        onLoad={() => setImgLoaded(true)}
        className={`w-full aspect-[16/11] object-cover ${imgLoaded ? "block" : "hidden"}`}
      />
      {imgLoaded && (
        <div className="absolute inset-0 bg-[#0F172A]/75 opacity-0 group-hover:opacity-100 transition-opacity duration-150 flex items-end p-3">
          <button
            type="button"
            onClick={() => onDelete(cert.id)}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/20 border border-red-500/40 text-red-200 text-xs font-medium hover:bg-red-500/30 transition-colors duration-150"
          >
            <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
            Delete
          </button>
        </div>
      )}
    </div>
  );
};

export default function Certificates() {
  const [certs, setCerts] = useState([]);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchCerts = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("certificates")
      .select("*")
      .order("created_at", { ascending: false });
    setCerts(data || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchCerts();
  }, []);

  const handleFile = (f) => {
    if (!f) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const uploadImage = async () => {
    if (!file) return;
    setUploading(true);
    const fileName = `cert-${Date.now()}-${file.name}`;
    await supabase.storage.from("certificate-images").upload(fileName, file);
    const { data } = supabase.storage
      .from("certificate-images")
      .getPublicUrl(fileName);
    await supabase.from("certificates").insert({ Img: data.publicUrl });
    setFile(null);
    setPreview(null);
    setUploading(false);
    fetchCerts();
  };

  const deleteCert = async (id) => {
    if (!confirm("Delete this certificate?")) return;
    await supabase.from("certificates").delete().eq("id", id);
    fetchCerts();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-lg bg-[#1E293B] border border-[#475569]/60 flex items-center justify-center">
          <Award className="w-4 h-4 text-[#BAE6FD]" strokeWidth={1.5} />
        </div>
        <div>
          <h1 className="text-xl font-semibold text-[#F8FAFC]">Certificates</h1>
          <p className="font-mono tabular-nums text-xs text-[#94A3B8]">
            {loading ? "Loading..." : `${certs.length} total`}
          </p>
        </div>
      </div>

      <Card>
        <div className="p-6 space-y-4">
          <h2 className="text-sm font-medium text-[#F8FAFC] flex items-center gap-2">
            <Plus className="w-4 h-4 text-[#BAE6FD]" strokeWidth={1.5} />
            Upload certificate image
          </h2>

          <label
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              handleFile(e.dataTransfer.files[0]);
            }}
            className={`flex flex-col items-center justify-center w-full min-h-[160px] rounded-xl border border-dashed cursor-pointer transition-colors duration-150 ${
              dragOver
                ? "border-[#0284C7] bg-[#0F172A]"
                : "border-[#475569] bg-[#0F172A]/60 hover:border-[#64748B]"
            }`}
          >
            {preview ? (
              <img
                src={preview}
                alt="Preview"
                className="max-h-40 object-contain rounded-lg p-2"
              />
            ) : (
              <div className="text-center space-y-2 p-6">
                <div className="w-10 h-10 rounded-lg bg-[#1E293B] border border-[#475569]/60 flex items-center justify-center mx-auto">
                  <ImageIcon className="w-5 h-5 text-[#BAE6FD]" strokeWidth={1.5} />
                </div>
                <p className="text-sm text-[#CBD5E1]">
                  Drop an image here or click to browse
                </p>
                <p className="text-xs text-[#64748B]">PNG, JPG, WebP</p>
              </div>
            )}
            <input
              type="file"
              accept="image/*"
              onChange={(e) => handleFile(e.target.files?.[0])}
              className="hidden"
            />
          </label>

          {file && (
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <p className="font-mono text-xs text-[#94A3B8] truncate flex-1">
                {file.name}
              </p>
              <div className="flex gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setFile(null);
                    setPreview(null);
                  }}
                  className="h-9 px-3 rounded-lg border border-[#475569]/60 text-xs text-[#CBD5E1] hover:text-[#F8FAFC] hover:bg-[#0F172A] transition-colors duration-150"
                >
                  Clear
                </button>
                <button
                  type="button"
                  onClick={uploadImage}
                  disabled={uploading}
                  className="inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-medium transition-colors duration-150 disabled:opacity-50"
                >
                  {uploading ? (
                    <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <Upload className="w-3.5 h-3.5" strokeWidth={1.5} />
                  )}
                  <span>{uploading ? "Uploading..." : "Upload"}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </Card>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : certs.length === 0 ? (
        <Card>
          <div className="p-14 text-center">
            <Award className="w-8 h-8 text-[#64748B] mx-auto mb-3" strokeWidth={1.5} />
            <p className="text-sm text-[#94A3B8]">No certificates uploaded yet.</p>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
          {certs.map((cert) => (
            <CertCard key={cert.id} cert={cert} onDelete={deleteCert} />
          ))}
        </div>
      )}
    </div>
  );
}
