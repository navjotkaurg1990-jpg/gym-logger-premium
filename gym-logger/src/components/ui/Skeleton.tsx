export function SkeletonCard() {
  return (
    <div className="skeleton rounded-xl p-4 h-24 w-full shadow-card card-depth" />
  );
}

export function SkeletonList({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}
