import { useEffect, useState } from "react";
import { Music2, Code2, Gamepad2, Headphones } from "lucide-react";

export default function PresenceWidget() {
  const [activities, setActivities] = useState([]);

  useEffect(() => {
    const fetchPresence = async () => {
      try {
        const res = await fetch("http://localhost:3001/api/presence");
        const data = await res.json();

        const normalized = (data.activities || []).slice(0, 2).map((a, idx) => {
          if (a.type === "spotify") {
            return {
              key: `spotify-${idx}`,
              title: a.title,
              subtitle: a.artist,
              image: a.image,
              type: "spotify",
              icon: "spotify",
              iconImage: a.iconImage || null,
            };
          }

          if (a.type === "coding") {
            return {
              key: `coding-${idx}`,
              title: a.details || "Coding",
              subtitle: a.state || a.app,
              type: "coding",
              icon: "vscode",
              iconImage: a.iconImage || null,
            };
          }

          return {
            key: `activity-${idx}`,
            title: a.name || "Active",
            subtitle: a.state || a.type,
            type: a.type || "unknown",
            icon: "gaming",
            iconImage: a.iconImage || null,
          };
        });

        setActivities(normalized);
      } catch (error) {
        console.error("Failed to fetch presence:", error);
      }
    };

    fetchPresence();
    const interval = setInterval(fetchPresence, 5000);
    return () => clearInterval(interval);
  }, []);

  if (!activities.length) return null;

  const getIcon = (iconType, className = "w-5 h-5") => {
    const icons = {
      spotify: <Music2 className={className} strokeWidth={1.5} />,
      vscode: <Code2 className={className} strokeWidth={1.5} />,
      gaming: <Gamepad2 className={className} strokeWidth={1.5} />,
      default: <Headphones className={className} strokeWidth={1.5} />,
    };
    return icons[iconType] || icons.default;
  };

  const getActivityLabel = (type) => {
    const labels = {
      spotify: "Now playing",
      coding: "Coding",
      gaming: "Playing",
      default: "Active",
    };
    return labels[type] || labels.default;
  };

  return (
    <div className="w-full space-y-2">
      {activities.map((act) => (
        <div
          key={act.key}
          className="rounded-xl bg-[#1E293B] border border-[#475569]/50 p-3 flex items-center gap-3"
        >
          <div className="w-12 h-12 rounded-lg overflow-hidden bg-[#0F172A] border border-[#475569]/50 flex items-center justify-center shrink-0 text-[#BAE6FD]">
            {act.image ? (
              <img
                src={act.image}
                alt={act.title}
                className="w-full h-full object-cover"
              />
            ) : act.iconImage ? (
              <img
                src={act.iconImage}
                alt={act.title}
                className="w-8 h-8 object-contain"
              />
            ) : (
              getIcon(act.icon, "w-5 h-5")
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="inline-flex items-center gap-1.5 mb-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#0D9488]" />
              <span className="font-mono text-[11px] text-[#BAE6FD]">
                {getActivityLabel(act.type)}
              </span>
            </div>
            <h3 className="text-sm font-medium text-[#F8FAFC] truncate">
              {act.title}
            </h3>
            <p className="text-xs text-[#94A3B8] truncate">{act.subtitle}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
