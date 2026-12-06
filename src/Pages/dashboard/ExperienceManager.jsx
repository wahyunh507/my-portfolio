import { useEffect, useState } from "react";
import { supabase } from "../../supabase";
import { Briefcase, Plus, Trash2, Pencil, X } from "lucide-react";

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
        className="w-full rounded-lg bg-[#0F172A] border border-[#475569]/60 px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder-[#64748B] outline-none focus:border-[#0284C7] transition-colors duration-150 resize-y min-h-[88px]"
      />
    ) : (
      <input
        type="text"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        className="w-full h-10 rounded-lg bg-[#0F172A] border border-[#475569]/60 px-3.5 text-sm text-[#F8FAFC] placeholder-[#64748B] outline-none focus:border-[#0284C7] transition-colors duration-150"
      />
    )}
  </div>
);

const Modal = ({ title, onClose, children }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
    <div
      className="absolute inset-0 bg-[#0F172A]/80 backdrop-blur-sm"
      onClick={onClose}
    />
    <div
      className="relative z-10 w-full max-w-lg rounded-2xl bg-[#1E293B] border border-[#475569]/60 flex flex-col overflow-hidden"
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

const emptyForm = () => ({
  title: "",
  organization: "",
  start_date: "",
  end_date: "Present",
  description: "",
  order_index: 0,
});

const ExperienceForm = ({ initial, onSubmit, onCancel, submitLabel, saving }) => {
  const [form, setForm] = useState(initial || emptyForm());
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(form);
      }}
      className="p-6 space-y-4"
    >
      <InputField
        label="Role / title"
        value={form.title}
        onChange={set("title")}
        placeholder="Project Development Manager"
        required
      />
      <InputField
        label="Organization"
        value={form.organization}
        onChange={set("organization")}
        placeholder="PT. Fiyansa Mulya"
        required
      />
      <div className="grid grid-cols-2 gap-3">
        <InputField
          label="Start date"
          value={form.start_date}
          onChange={set("start_date")}
          placeholder="September 2024"
          required
        />
        <InputField
          label="End date"
          value={form.end_date}
          onChange={set("end_date")}
          placeholder="Present"
          required
        />
      </div>
      <InputField
        label="Order index"
        value={String(form.order_index ?? 0)}
        onChange={(e) =>
          setForm((f) => ({ ...f, order_index: parseInt(e.target.value, 10) || 0 }))
        }
        placeholder="1"
      />
      <InputField
        label="Description (optional)"
        value={form.description || ""}
        onChange={set("description")}
        placeholder="Key responsibilities and outcomes"
        rows={3}
      />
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
          disabled={saving}
          className="h-10 px-5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-medium transition-colors duration-150 disabled:opacity-50"
        >
          {saving ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
};

export default function ExperienceManager() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [editItem, setEditItem] = useState(null);

  const fetchItems = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("portfolio_experience")
      .select("*")
      .order("order_index", { ascending: true });
    setItems(data || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleCreate = async (form) => {
    setSaving(true);
    await supabase.from("portfolio_experience").insert({
      title: form.title,
      organization: form.organization,
      start_date: form.start_date,
      end_date: form.end_date,
      description: form.description || null,
      order_index: Number(form.order_index) || 0,
    });
    setSaving(false);
    setShowCreate(false);
    fetchItems();
  };

  const handleEdit = async (form) => {
    setSaving(true);
    await supabase
      .from("portfolio_experience")
      .update({
        title: form.title,
        organization: form.organization,
        start_date: form.start_date,
        end_date: form.end_date,
        description: form.description || null,
        order_index: Number(form.order_index) || 0,
      })
      .eq("id", editItem.id);
    setSaving(false);
    setEditItem(null);
    fetchItems();
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this experience entry?")) return;
    await supabase.from("portfolio_experience").delete().eq("id", id);
    fetchItems();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#1E293B] border border-[#475569]/60 flex items-center justify-center">
            <Briefcase className="w-4 h-4 text-[#BAE6FD]" strokeWidth={1.5} />
          </div>
          <div>
            <h1 className="text-xl font-semibold text-[#F8FAFC]">Experience</h1>
            <p className="font-mono tabular-nums text-xs text-[#94A3B8]">
              {loading ? "Loading..." : `${items.length} entries`}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setShowCreate(true)}
          className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-medium transition-colors duration-150"
        >
          <Plus className="w-4 h-4" strokeWidth={1.5} />
          <span>Add experience</span>
        </button>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-24 rounded-2xl bg-[#1E293B] border border-[#475569]/40"
            />
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <Card key={item.id}>
              <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="min-w-0">
                  <h3 className="font-medium text-[#F8FAFC]">{item.title}</h3>
                  <p className="text-sm text-[#BAE6FD]">{item.organization}</p>
                  <p className="font-mono tabular-nums text-xs text-[#94A3B8] mt-1">
                    {item.start_date} — {item.end_date}
                  </p>
                  {item.description && (
                    <p className="text-xs text-[#CBD5E1] mt-2 line-clamp-2 leading-relaxed">
                      {item.description}
                    </p>
                  )}
                </div>
                <div className="flex gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setEditItem(item)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#475569]/60 text-[#BAE6FD] hover:bg-[#0F172A] text-xs font-medium transition-colors duration-150"
                  >
                    <Pencil className="w-3 h-3" strokeWidth={1.5} /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-500/30 text-red-300 hover:bg-red-500/10 text-xs font-medium transition-colors duration-150"
                  >
                    <Trash2 className="w-3 h-3" strokeWidth={1.5} /> Delete
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {showCreate && (
        <Modal title="Add experience" onClose={() => setShowCreate(false)}>
          <ExperienceForm
            initial={emptyForm()}
            onSubmit={handleCreate}
            onCancel={() => setShowCreate(false)}
            submitLabel="Create"
            saving={saving}
          />
        </Modal>
      )}
      {editItem && (
        <Modal title="Edit experience" onClose={() => setEditItem(null)}>
          <ExperienceForm
            initial={editItem}
            onSubmit={handleEdit}
            onCancel={() => setEditItem(null)}
            submitLabel="Save changes"
            saving={saving}
          />
        </Modal>
      )}
    </div>
  );
}
