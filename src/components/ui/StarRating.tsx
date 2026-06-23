export function StarRating({ rating, className = "" }: { rating: number | null | undefined; className?: string }) {
  const stars = Math.max(0, Math.min(5, (rating ?? 0) / 2));

  return (
    <span className={`inline-flex items-center leading-none text-red-500 ${className}`} aria-label={`${stars.toFixed(1)} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, index) => {
        const fill = Math.max(0, Math.min(1, stars - index));
        return (
          <span key={index} className="relative inline-block">
            <span className="text-neutral-200">★</span>
            <span className="absolute inset-0 overflow-hidden text-red-500" style={{ width: `${fill * 100}%` }}>
              ★
            </span>
          </span>
        );
      })}
    </span>
  );
}
