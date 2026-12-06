const LoadingScreen = () => (
  <div className="min-h-screen bg-[#0F172A] flex items-center justify-center">
    <div className="flex flex-col items-center gap-3 p-6">
      <div className="w-8 h-8 rounded-full border-2 border-[#475569] border-t-[#0284C7] animate-spin" />
      <span className="text-sm text-[#94A3B8]">Loading...</span>
    </div>
  </div>
);

export default LoadingScreen;
