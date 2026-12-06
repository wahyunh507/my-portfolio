import { Linkedin, Github, Mail, ExternalLink } from "lucide-react";

const SocialLinks = ({ githubUrl = "", linkedinUrl = "", email = "" }) => {
  const links = [
    linkedinUrl && {
      name: "LinkedIn",
      subText: "Connect professionally",
      icon: Linkedin,
      url: linkedinUrl,
    },
    githubUrl && {
      name: "GitHub",
      subText: "Explore source repositories",
      icon: Github,
      url: githubUrl,
    },
    email && {
      name: "Email",
      subText: email,
      icon: Mail,
      url: `mailto:${email}`,
    },
  ].filter(Boolean);

  if (links.length === 0) {
    return (
      <div className="rounded-2xl bg-[#111827] border border-slate-700/50 p-6 text-sm text-[#94A3B8]">
        Social links will appear once configured in General Settings.
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-[#111827] border border-slate-700/50 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] p-6">
      <h3 className="text-base font-medium text-[#F8FAFC] mb-4">Direct channels</h3>
      <div className="space-y-2.5">
        {links.map(({ name, subText, icon: Icon, url }) => {
          const isMail = url.startsWith("mailto:");
          return (
            <a
              key={name}
              href={url}
              target={isMail ? undefined : "_blank"}
              rel={isMail ? undefined : "noopener noreferrer"}
              className="group flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#0B1120] border border-slate-700/60 hover:border-[#38BDF8]/50 transition-colors duration-150"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-[#111827] border border-slate-700/60 flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4 text-[#38BDF8]" strokeWidth={1.5} />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#F8FAFC]">{name}</p>
                  <p className="text-xs text-[#94A3B8] truncate">{subText}</p>
                </div>
              </div>
              <ExternalLink
                className="w-4 h-4 text-[#94A3B8] group-hover:text-[#38BDF8] transition-colors duration-150 shrink-0"
                strokeWidth={1.5}
              />
            </a>
          );
        })}
      </div>
    </div>
  );
};

export default SocialLinks;
