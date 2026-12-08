export function SkeletonCard() {
  return (
    <div className="animate-pulse rounded-2xl border border-white/10 bg-[#0D182B] p-5 space-y-4">
      <div className="h-40 w-full rounded-xl bg-white/5" />
      <div className="h-4 w-2/3 rounded bg-white/10" />
      <div className="h-3 w-full rounded bg-white/5" />
      <div className="h-3 w-4/5 rounded bg-white/5" />
    </div>
  );
}
