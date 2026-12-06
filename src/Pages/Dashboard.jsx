import { useState } from "react";
import {
  Routes,
  Route,
  Link,
  Navigate,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { supabase } from "../supabase";
import Projects from "./dashboard/Projects";
import Certificates from "./dashboard/Certificates";
import Comments from "./dashboard/Comments";
import Settings from "./dashboard/Settings";
import ExperienceManager from "./dashboard/ExperienceManager";
import EducationManager from "./dashboard/EducationManager";
import {
  FolderGit2,
  Award,
  MessageSquare,
  LogOut,
  LayoutDashboard,
  Menu,
  X,
  Settings as SettingsIcon,
  Briefcase,
  GraduationCap,
  ExternalLink,
} from "lucide-react";

const NAV_ITEMS = [
  { to: "projects", label: "Projects", icon: FolderGit2 },
  { to: "certificates", label: "Certificates", icon: Award },
  { to: "comments", label: "Comments", icon: MessageSquare },
  { to: "settings", label: "General settings", icon: SettingsIcon },
  { to: "experience", label: "Experience", icon: Briefcase },
  { to: "education", label: "Education", icon: GraduationCap },
];

export default function Dashboard() {
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/login");
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full p-4 gap-6">
      {/* Brand header */}
      <div className="flex items-center justify-between gap-2 px-2 pt-1 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-[#0F172A] border border-[#475569]/60 flex items-center justify-center shrink-0">
            <LayoutDashboard className="w-4 h-4 text-[#BAE6FD]" strokeWidth={1.5} />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-[#F8FAFC] truncate">Portfolio CMS</p>
            <p className="font-mono text-[11px] text-[#64748B] truncate">Admin panel</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
          className="lg:hidden p-1.5 rounded-lg text-[#94A3B8] hover:text-[#F8FAFC]"
        >
          <X className="w-4 h-4" strokeWidth={1.5} />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex flex-col gap-1 flex-1 min-h-0" aria-label="Dashboard menu">
        <p className="text-xs font-medium text-[#64748B] px-2.5 mb-1.5 shrink-0">
          Workspace
        </p>
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
          const active = location.pathname.includes(to);
          return (
            <Link
              key={to}
              to={to}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-2.5 h-9 px-2.5 rounded-lg text-sm font-medium transition-colors duration-150 shrink-0 ${
                active
                  ? "bg-[#0F172A] border border-[#475569]/60 text-[#F8FAFC]"
                  : "text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#0F172A]/50 border border-transparent"
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 ${
                  active ? "text-[#BAE6FD]" : "text-[#64748B]"
                }`}
                strokeWidth={1.5}
              />
              <span className="truncate">{label}</span>
              {active && (
                <span className="ml-auto w-1.5 h-1.5 rounded-full bg-[#2563EB] shrink-0" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer actions */}
      <div className="pt-3 border-t border-[#475569]/40 space-y-1 shrink-0">
        <Link
          to="/"
          className="flex items-center gap-2.5 h-9 px-2.5 rounded-lg text-sm text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#0F172A]/50 transition-colors duration-150"
        >
          <ExternalLink className="w-4 h-4 text-[#64748B] shrink-0" strokeWidth={1.5} />
          <span>View public site</span>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 h-9 px-2.5 rounded-lg text-sm text-[#94A3B8] hover:text-red-300 hover:bg-red-500/10 transition-colors duration-150"
        >
          <LogOut className="w-4 h-4 shrink-0" strokeWidth={1.5} />
          <span>Sign out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div
      className="relative z-10 flex bg-[#0F172A] text-[#F8FAFC]"
      style={{ height: "100dvh" }}
    >
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-[#0F172A]/75 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Desktop sidebar */}
      <aside
        className="hidden lg:flex w-64 shrink-0 flex-col border-r border-[#475569]/40 bg-[#1E293B]"
        style={{ height: "100dvh", position: "sticky", top: 0 }}
      >
        <SidebarContent />
      </aside>

      {/* Mobile drawer */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 w-64 flex flex-col border-r border-[#475569]/40 bg-[#1E293B] transition-transform duration-200 lg:hidden ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <SidebarContent />
      </aside>

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0 min-h-0">
        <div className="lg:hidden flex items-center gap-3 px-4 h-14 border-b border-[#475569]/40 bg-[#1E293B] shrink-0">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open menu"
            className="p-2 rounded-lg border border-[#475569]/60 text-[#CBD5E1] hover:text-[#F8FAFC] transition-colors duration-150"
          >
            <Menu className="w-4 h-4" strokeWidth={1.5} />
          </button>
          <span className="text-sm font-medium text-[#F8FAFC]">Portfolio CMS</span>
        </div>

        <main className="flex-1 overflow-y-auto p-6 lg:p-8">
          <div className="max-w-6xl mx-auto">
            <Routes>
              <Route index element={<Navigate to="projects" replace />} />
              <Route path="projects" element={<Projects />} />
              <Route path="certificates" element={<Certificates />} />
              <Route path="comments" element={<Comments />} />
              <Route path="settings" element={<Settings />} />
              <Route path="experience" element={<ExperienceManager />} />
              <Route path="education" element={<EducationManager />} />
            </Routes>
          </div>
        </main>
      </div>
    </div>
  );
}
