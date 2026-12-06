import { useState } from "react";
import { supabase } from "../supabase";
import { useNavigate } from "react-router-dom";
import { Mail, Lock, LogIn, Eye, EyeOff, Shield } from "lucide-react";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) {
      alert(error.message);
      setLoading(false);
      return;
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", data.user.id)
      .single();

    if (profile?.role !== "admin") {
      alert("Access denied");
      await supabase.auth.signOut();
      setLoading(false);
      return;
    }
    navigate("/dashboard");
  };

  return (
    <div className="relative z-10 min-h-screen bg-[#0F172A] flex items-center justify-center px-6">
      <div className="w-full max-w-md rounded-2xl bg-[#1E293B] border border-[#475569]/50 p-8 space-y-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-[#0F172A] border border-[#475569]/60 font-mono text-xs text-[#BAE6FD]">
            <Shield className="w-3.5 h-3.5 text-[#0D9488]" strokeWidth={1.5} />
            <span>Admin portal</span>
          </div>
          <h1 className="text-2xl font-semibold text-[#F8FAFC]">Sign in</h1>
          <p className="text-sm text-[#94A3B8]">
            Manage portfolio settings, projects, experience, and comments.
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="admin-email" className="block text-sm font-medium text-[#CBD5E1]">
              Email
            </label>
            <div className="flex items-center rounded-lg bg-[#0F172A] border border-[#475569]/60 focus-within:border-[#0284C7] transition-colors duration-150">
              <Mail className="w-4 h-4 text-[#64748B] ml-3.5 shrink-0" strokeWidth={1.5} />
              <input
                id="admin-email"
                type="email"
                placeholder="admin@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full h-10 bg-transparent px-3 text-sm text-[#F8FAFC] placeholder-[#64748B] outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="admin-password" className="block text-sm font-medium text-[#CBD5E1]">
              Password
            </label>
            <div className="flex items-center rounded-lg bg-[#0F172A] border border-[#475569]/60 focus-within:border-[#0284C7] transition-colors duration-150">
              <Lock className="w-4 h-4 text-[#64748B] ml-3.5 shrink-0" strokeWidth={1.5} />
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full h-10 bg-transparent px-3 text-sm text-[#F8FAFC] placeholder-[#64748B] outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="mr-3 shrink-0 text-[#64748B] hover:text-[#CBD5E1] transition-colors duration-150"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" strokeWidth={1.5} />
                ) : (
                  <Eye className="w-4 h-4" strokeWidth={1.5} />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-10 mt-2 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors duration-150 disabled:opacity-50"
          >
            {loading ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <span>Sign in</span>
                <LogIn className="w-4 h-4" strokeWidth={1.5} />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
