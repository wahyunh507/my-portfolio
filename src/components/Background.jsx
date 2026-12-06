const AnimatedBackground = () => (
  <div className="fixed inset-0 z-0 pointer-events-none bg-[#0F172A]" aria-hidden="true">
    <div
      className="absolute inset-0 opacity-[0.06]"
      style={{
        backgroundImage:
          "linear-gradient(to right, #64748B 1px, transparent 1px), linear-gradient(to bottom, #64748B 1px, transparent 1px)",
        backgroundSize: "48px 48px",
      }}
    />
  </div>
);

export default AnimatedBackground;
