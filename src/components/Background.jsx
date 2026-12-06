const AnimatedBackground = () => (
  <div className="fixed inset-0 z-0 pointer-events-none bg-[#0B1120]" aria-hidden="true">
    <div
      className="absolute inset-0 opacity-[0.045]"
      style={{
        backgroundImage:
          "linear-gradient(to right, #94A3B8 1px, transparent 1px), linear-gradient(to bottom, #94A3B8 1px, transparent 1px)",
        backgroundSize: "56px 56px",
      }}
    />
  </div>
);

export default AnimatedBackground;
