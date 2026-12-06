import { memo, useMemo } from 'react';
import { DEFAULT_HERO_CONFIG } from '../hooks/usePortfolioSettings';

const SPEED_FACTOR = { slow: 1.8, normal: 1, fast: 0.6 };

// Isometric architectural prism for the Digital Twin schematic
const isoPrism = (cx, cy, w, h) => {
  const t = w * 0.52;
  const top = `${cx},${cy - h} ${cx + w},${cy - h + t} ${cx},${cy - h + t * 2} ${cx - w},${cy - h + t}`;
  const left = `${cx - w},${cy - h + t} ${cx - w},${cy + t} ${cx},${cy + t * 2} ${cx},${cy - h + t * 2}`;
  const right = `${cx},${cy - h + t * 2} ${cx},${cy + t * 2} ${cx + w},${cy + t} ${cx + w},${cy - h + t}`;
  return { top, left, right };
};

const SchematicPrism = ({ cx, cy, w, h, stroke, fillTop, fillLeft, fillRight }) => {
  const faces = isoPrism(cx, cy, w, h);
  return (
    <g stroke={stroke} strokeWidth="1.2" strokeLinejoin="round">
      <polygon points={faces.left} fill={fillLeft} />
      <polygon points={faces.right} fill={fillRight} />
      <polygon points={faces.top} fill={fillTop} />
    </g>
  );
};

const CyberHeroIllustration = memo(({ config }) => {
  const cfg = useMemo(() => ({ ...DEFAULT_HERO_CONFIG, ...(config || {}) }), [config]);
  const factor = SPEED_FACTOR[cfg.animation_speed] || 1;
  const d = (ms) => `${(ms * factor).toFixed(2)}s`;

  const sensors = [
    { x: 124, y: 142, kind: 'sky' },
    { x: 164, y: 124, kind: 'coral' },
    { x: 148, y: 168, kind: 'sky' },
    { x: 214, y: 162, kind: 'sky' },
    { x: 112, y: 184, kind: 'ocean' },
    { x: 174, y: 196, kind: 'sky' },
  ];

  const termLines = [
    '$ openclaw sync --cluster edge',
    '  twin-nodes: 24/24 healthy',
    '  pipeline: deploy-prod ok (4.2s)',
    '  telemetry: streaming 912 Mbps',
  ];

  const barHeights = [14, 22, 18, 28, 20, 32, 24, 16];

  return (
    <div
      className="w-full select-none rounded-2xl bg-[#111827] border border-slate-700/50 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] p-4 sm:p-5"
      aria-label="Digital twin, AI DevOps, and IoT systems schematic"
    >
      <style>{`
        @keyframes sch-dash { to { stroke-dashoffset: -32; } }
        @keyframes sch-scan {
          0% { transform: translateY(-28px); opacity: 0; }
          18% { opacity: 0.75; }
          82% { opacity: 0.75; }
          100% { transform: translateY(58px); opacity: 0; }
        }
        @keyframes sch-pulse {
          0%, 100% { opacity: 0.5; }
          50% { opacity: 1; }
        }
      `}</style>

      {/* Window chrome header */}
      <div className="flex items-center justify-between gap-3 pb-3 mb-3 border-b border-slate-700/50">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-2 h-2 rounded-full bg-[#38BDF8] shrink-0" />
          <span className="font-mono text-xs text-[#F8FAFC] truncate">
            {cfg.title_top}
          </span>
        </div>
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#0B1120] border border-slate-700/60 font-mono text-[11px] text-[#CBD5E1] shrink-0">
          <span
            className="w-1.5 h-1.5 rounded-full bg-[#F97316]"
            style={{ animation: `sch-pulse ${d(2200)} ease-in-out infinite` }}
          />
          {cfg.status_badge}
        </span>
      </div>

      {/* Main precision schematic SVG */}
      <svg viewBox="0 0 560 360" className="w-full h-auto block" role="img">
        <defs>
          <pattern id="sch-grid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path
              d="M 24 0 L 0 0 0 24"
              fill="none"
              stroke="#334155"
              strokeOpacity="0.32"
              strokeWidth="0.7"
            />
          </pattern>
        </defs>

        {/* Schematic canvas */}
        <rect
          x="1"
          y="1"
          width="558"
          height="358"
          rx="10"
          fill="#0B1120"
          stroke="#334155"
          strokeOpacity="0.65"
        />
        <rect x="2" y="2" width="556" height="356" rx="9" fill="url(#sch-grid)" />

        {/* === Top-Left: Digital Twin Isometric Architecture === */}
        <g>
          <polygon
            points="154,182 268,214 166,250 52,218"
            fill="#111827"
            fillOpacity="0.85"
            stroke="#334155"
            strokeWidth="1"
          />

          <SchematicPrism
            cx={148}
            cy={196}
            w={44}
            h={78}
            stroke="#0284C7"
            fillTop="#1E3A5F"
            fillLeft="#13253D"
            fillRight="#0D1B2E"
          />
          <SchematicPrism
            cx={148}
            cy={196}
            w={22}
            h={110}
            stroke="#38BDF8"
            fillTop="#0284C7"
            fillLeft="#173252"
            fillRight="#102540"
          />
          <SchematicPrism
            cx={216}
            cy={210}
            w={26}
            h={50}
            stroke="#38BDF8"
            fillTop="#1E293B"
            fillLeft="#152033"
            fillRight="#0F172A"
          />

          <g style={{ animation: `sch-scan ${d(4200)} ease-in-out infinite` }}>
            <line
              x1="98"
              y1="146"
              x2="202"
              y2="146"
              stroke="#38BDF8"
              strokeWidth="1.4"
              strokeDasharray="4 3"
            />
          </g>

          {sensors.map((s, idx) => {
            const fill =
              s.kind === 'coral'
                ? '#F97316'
                : s.kind === 'ocean'
                ? '#0284C7'
                : '#38BDF8';
            return (
              <g key={idx}>
                <circle cx={s.x} cy={s.y} r="5.5" fill={fill} fillOpacity="0.16" />
                <circle cx={s.x} cy={s.y} r="2.6" fill={fill} />
              </g>
            );
          })}

          <text
            x="24"
            y="32"
            fill="#94A3B8"
            fontSize="10"
            fontFamily="'JetBrains Mono', monospace"
          >
            NODE_TOPOLOGY // 01
          </text>
        </g>

        {/* === Bus Connections === */}
        <g fill="none" strokeWidth="1.4">
          <path d="M 152 246 L 152 268 L 114 268 L 114 276" stroke="#334155" />
          <path d="M 244 202 L 308 202 L 308 160 L 336 160" stroke="#334155" />
          <path d="M 250 304 L 308 304 L 308 242 L 336 242" stroke="#334155" />

          <path
            d="M 244 202 L 308 202 L 308 160 L 336 160"
            stroke="#38BDF8"
            strokeDasharray="6 10"
            style={{ animation: `sch-dash ${d(2200)} linear infinite` }}
          />
          <path
            d="M 250 304 L 308 304 L 308 242 L 336 242"
            stroke="#0284C7"
            strokeDasharray="6 10"
            style={{ animation: `sch-dash ${d(2600)} linear infinite` }}
          />
        </g>

        <circle cx="308" cy="202" r="3" fill="#38BDF8" />
        <circle cx="308" cy="242" r="3" fill="#0284C7" />

        {/* === Bottom-Left: IoT & Edge Telemetry Panel === */}
        <g>
          <rect
            x="20"
            y="264"
            width="230"
            height="78"
            rx="8"
            fill="#111827"
            stroke="#334155"
            strokeOpacity="0.75"
          />
          <text
            x="34"
            y="284"
            fill="#F8FAFC"
            fontSize="11"
            fontWeight="500"
            fontFamily="'Inter', sans-serif"
          >
            {cfg.iot_title}
          </text>
          <text
            x="34"
            y="300"
            fill="#94A3B8"
            fontSize="9.5"
            fontFamily="'JetBrains Mono', monospace"
          >
            {cfg.iot_chip}
          </text>

          <rect
            x="166"
            y="273"
            width="72"
            height="20"
            rx="5"
            fill="#0B1120"
            stroke="#38BDF8"
            strokeOpacity="0.45"
          />
          <text
            x="202"
            y="286.5"
            textAnchor="middle"
            fill="#38BDF8"
            fontSize="9.5"
            fontWeight="500"
            fontFamily="'JetBrains Mono', monospace"
          >
            {cfg.throughput_label}
          </text>

          {barHeights.map((h, i) => (
            <rect
              key={i}
              x={34 + i * 16}
              y={332 - h * 0.7}
              width="10"
              height={h * 0.7}
              rx="2"
              fill={i === 5 ? '#38BDF8' : i === 3 ? '#0284C7' : '#1E293B'}
            />
          ))}
        </g>

        {/* === Right: AI DevOps & Automation Cluster Panel === */}
        <g>
          <rect
            x="336"
            y="44"
            width="204"
            height="236"
            rx="8"
            fill="#111827"
            stroke="#334155"
            strokeOpacity="0.75"
          />

          <text
            x="352"
            y="68"
            fill="#F8FAFC"
            fontSize="11.5"
            fontWeight="500"
            fontFamily="'Inter', sans-serif"
          >
            {cfg.devops_title}
          </text>
          <text
            x="352"
            y="84"
            fill="#94A3B8"
            fontSize="9"
            fontFamily="'JetBrains Mono', monospace"
          >
            {cfg.devops_subtitle}
          </text>

          <line x1="352" y1="96" x2="524" y2="96" stroke="#334155" strokeOpacity="0.6" />

          <text
            x="352"
            y="112"
            fill="#94A3B8"
            fontSize="8.5"
            fontFamily="'JetBrains Mono', monospace"
          >
            CLUSTER NODES
          </text>
          {[0, 1, 2].map((row) =>
            [0, 1, 2, 3, 4, 5].map((col) => {
              const idx = row * 6 + col;
              const isAlert = idx === 11;
              const isActive = idx % 5 !== 4;
              return (
                <rect
                  key={`${row}-${col}`}
                  x={352 + col * 28}
                  y={120 + row * 18}
                  width="20"
                  height="10"
                  rx="2.5"
                  fill={isAlert ? '#F97316' : isActive ? '#0284C7' : '#1E293B'}
                  fillOpacity={isActive || isAlert ? '0.9' : '0.85'}
                />
              );
            })
          )}

          <rect
            x="352"
            y="186"
            width="172"
            height="80"
            rx="6"
            fill="#0B1120"
            stroke="#334155"
            strokeOpacity="0.65"
          />
          {termLines.map((line, i) => (
            <text
              key={i}
              x="360"
              y={204 + i * 16}
              fill={i === 0 ? '#F8FAFC' : i === 2 ? '#38BDF8' : '#94A3B8'}
              fontSize="8.2"
              fontFamily="'JetBrains Mono', monospace"
            >
              {line}
            </text>
          ))}
        </g>

        {/* === Footer Metadata Bar === */}
        <text
          x="336"
          y="334"
          fill="#94A3B8"
          fontSize="10"
          fontFamily="'JetBrains Mono', monospace"
          letterSpacing="1.5"
        >
          {cfg.brand_watermark}
        </text>
        <text
          x="540"
          y="334"
          textAnchor="end"
          fill="#38BDF8"
          fontSize="10.5"
          fontWeight="500"
          fontFamily="'JetBrains Mono', monospace"
        >
          {cfg.initials}
        </text>
      </svg>
    </div>
  );
});

CyberHeroIllustration.displayName = 'CyberHeroIllustration';

export default CyberHeroIllustration;
