'use client';

const SkeletonBlock = ({ className = '' }: { className?: string }) => (
  <div className={`relative overflow-hidden rounded-xl bg-white/[0.045] ${className}`}>
    <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/[0.07] to-transparent" />
  </div>
);

export default function ProductSkeleton() {
  return (
    <div className="rounded-3xl glass-panel border border-white/8 overflow-hidden">
      <div className="relative aspect-square bg-slate-900/60">
        <SkeletonBlock className="absolute inset-4 rounded-2xl" />
      </div>
      <div className="p-5 space-y-3">
        <div className="flex items-center justify-between">
          <SkeletonBlock className="h-3 w-16" />
          <SkeletonBlock className="h-5 w-14 rounded-full" />
        </div>
        <SkeletonBlock className="h-4 w-3/4" />
        <SkeletonBlock className="h-3 w-full" />
        <SkeletonBlock className="h-3 w-2/3" />
        <div className="pt-3 border-t border-white/5 flex items-center justify-between">
          <SkeletonBlock className="h-5 w-20" />
          <SkeletonBlock className="h-9 w-20 rounded-2xl" />
        </div>
      </div>
    </div>
  );
}
