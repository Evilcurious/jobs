// Devzard mark — DZ monogram with cyan slash. Replaces the old "co" badge.
// Keeps the same export name for backward compat; new code should use DevzardMark.
export function CoMark({ size = 32 }: { size?: number }) {
  return <DevzardMark size={size} />;
}

export function DevzardMark({ size = 32 }: { size?: number }) {
  return (
    <span
      aria-hidden="true"
      className="inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[8px] border border-white/10 bg-[#080C18] shadow-sm"
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 96 96" width={size} height={size} className="h-full w-full" role="img" aria-label="Devzard">
        <rect width="96" height="96" rx="18" fill="#080C18" />
        {/* D */}
        <path
          d="M 16 14 L 16 72 L 40.5 72 L 49 63.5 L 31.5 63.5 L 27.5 63.5 L 27.5 22.5 L 39.5 31.5 L 42.5 38.5 L 45.5 44.5 L 52.5 34 L 49.5 28 L 36 14 Z"
          fill="white"
        />
        {/* Z */}
        <path
          d="M 37 14 L 88 14 L 78.5 24.5 L 57.5 24.5 L 47 24.5 L 37 14 Z M 79.5 24.5 L 42.5 72 L 38 76 L 79.5 76 L 87.5 67 L 66.5 67 L 62.5 67 L 79.5 40.5 L 82 36 L 79.5 24.5 Z"
          fill="white"
        />
        {/* Cyan slash */}
        <path d="M 30.5 63.5 L 54.5 33.5 L 61.5 27.5 L 63.5 27.5 L 64 28.5 L 38.5 63.5 Z" fill="#00C7E8" />
      </svg>
    </span>
  );
}

export function DevzardWordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center tracking-[0.18em] ${className}`} aria-label="DEVZARD">
      DEVZARD
    </span>
  );
}