// Devzard DZ mark — sharp geometric D+Z with cyan slash. Keep CoMark alias.
export function CoMark({ size = 36 }: { size?: number }) {
  return <DevzardMark size={size} />;
}

export function DevzardMark({ size = 36 }: { size?: number }) {
  return (
    <span
      aria-hidden="true"
      className="inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[9px] bg-white shadow-[0_1px_8px_rgba(0,0,0,0.2)] ring-1 ring-white/10"
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 96 96" width={size} height={size} className="h-full w-full">
        <rect width="96" height="96" rx="20" fill="#080C18" />
        <path d="M 14 12 L 14 74 L 42 74 L 51.5 64.5 L 34 64.5 L 27 64.5 L 27 20.5 L 40.5 30.5 L 44 37.5 L 47.5 45 L 55.5 33.5 L 52 26.5 L 35.5 12 Z" fill="white" />
        <path d="M 36 12 L 89 12 L 79 23.5 L 55.5 23.5 L 45 23.5 L 36 12 Z M 80.5 23.5 L 41.5 74 L 36.5 79 L 81.5 79 L 90.5 69.5 L 67 69.5 L 80.5 44.5 L 83.5 39 L 80.5 23.5 Z" fill="white" />
        <path d="M 30 64.5 L 56.5 32.5 L 64 26 L 66 26 L 66.2 27.2 L 38.5 64.5 Z" fill="#00C7E8" />
      </svg>
    </span>
  );
}

export function DevzardWordmark({ className = "" }: { className?: string }) {
  return <span className={`tracking-[0.18em] font-black ${className}`}>DEVZARD</span>;
}
