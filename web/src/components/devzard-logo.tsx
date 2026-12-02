export function DevzardHeroLockup() {
  return (
    <div className="flex flex-col items-center gap-3 py-1">
      <div className="rounded-[18px] bg-white p-3 shadow-[0_8px_32px_rgba(0,0,0,0.12)] ring-1 ring-black/10 dark:bg-[#0B1626] dark:ring-white/10">
        <svg viewBox="0 0 96 96" width="96" height="96" className="block" role="img" aria-label="Devzard DZ mark">
          <rect width="96" height="96" rx="20" fill="#080C18" />
          <path d="M 14 12 L 14 74 L 42 74 L 51.5 64.5 L 34 64.5 L 27 64.5 L 27 20.5 L 40.5 30.5 L 44 37.5 L 47.5 45 L 55.5 33.5 L 52 26.5 L 35.5 12 Z" fill="white" />
          <path d="M 36 12 L 89 12 L 79 23.5 L 55.5 23.5 L 45 23.5 L 36 12 Z M 80.5 23.5 L 41.5 74 L 36.5 79 L 81.5 79 L 90.5 69.5 L 67 69.5 L 80.5 44.5 L 83.5 39 L 80.5 23.5 Z" fill="white" />
          <path d="M 30 64.5 L 56.5 32.5 L 64 26 L 66 26 L 66.2 27.2 L 38.5 64.5 Z" fill="#00C7E8" />
        </svg>
      </div>
      <div className="text-center leading-none">
        <div className="text-[26px] font-black tracking-[0.22em] text-foreground">DEVZARD</div>
        <div className="mt-1 font-mono text-[10px] font-semibold tracking-[0.20em] text-[#00A8C5] dark:text-[#33D6EF]">WHERE TALENT MEETS OPPORTUNITY</div>
        <div className="mx-auto mt-2 h-[2px] w-20 rounded-full bg-[#00C7E8] opacity-70" />
      </div>
    </div>
  );
}
