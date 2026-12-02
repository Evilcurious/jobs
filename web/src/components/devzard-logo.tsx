import Image from "next/image";

export function DevzardFullLogo({ size = 120, showWordmark = true }: { size?: number; showWordmark?: boolean }) {
  return (
    <div className="flex flex-col items-center gap-3">
      <div
        className="relative overflow-hidden rounded-[14px] bg-white shadow-[0_4px_24px_rgba(0,0,0,0.06)] ring-1 ring-black/5 dark:bg-[#0B1220] dark:ring-white/10"
        style={{ width: size, height: size }}
      >
        {/* Use SVG vector for crisp mark */}
        <svg viewBox="0 0 96 96" className="h-full w-full p-[10px]" role="img" aria-label="Devzard DZ mark">
          {/* D */}
          <path
            d="M 16 14 L 16 72 L 40.5 72 L 49 63.5 L 31.5 63.5 L 27.5 63.5 L 27.5 22.5 L 39.5 31.5 L 42.5 38.5 L 45.5 44.5 L 52.5 34 L 49.5 28 L 36 14 Z"
            fill="currentColor"
            className="text-black dark:text-white"
          />
          {/* Z */}
          <path
            d="M 37 14 L 88 14 L 78.5 24.5 L 57.5 24.5 L 47 24.5 L 37 14 Z M 79.5 24.5 L 42.5 72 L 38 76 L 79.5 76 L 87.5 67 L 66.5 67 L 62.5 67 L 79.5 40.5 L 82 36 L 79.5 24.5 Z"
            fill="currentColor"
            className="text-black dark:text-white"
          />
          {/* Cyan slash */}
          <path d="M 30.5 63.5 L 54.5 33.5 L 61.5 27.5 L 63.5 27.5 L 64 28.5 L 38.5 63.5 Z" fill="#00C7E8" />
        </svg>
      </div>
      {showWordmark && (
        <span className="text-[13px] font-extrabold tracking-[0.28em] text-foreground">DEVZARD</span>
      )}
    </div>
  );
}

export function DevzardHeroLockup() {
  return (
    <div className="flex flex-col items-center gap-5 py-2">
      <svg viewBox="0 0 320 180" className="h-auto w-[220px] md:w-[280px]" role="img" aria-label="Devzard">
        {/* Mark centered */}
        <g transform="translate(112, 10)">
          <rect x="0" y="0" width="96" height="96" rx="18" fill="currentColor" className="text-black dark:text-white" opacity="0" />
          {/* D */}
          <path
            d="M 16 14 L 16 72 L 40.5 72 L 49 63.5 L 31.5 63.5 L 27.5 63.5 L 27.5 22.5 L 39.5 31.5 L 42.5 38.5 L 45.5 44.5 L 52.5 34 L 49.5 28 L 36 14 Z"
            className="text-black dark:text-white"
            fill="currentColor"
          />
          <path
            d="M 37 14 L 88 14 L 78.5 24.5 L 57.5 24.5 L 47 24.5 L 37 14 Z M 79.5 24.5 L 42.5 72 L 38 76 L 79.5 76 L 87.5 67 L 66.5 67 L 62.5 67 L 79.5 40.5 L 82 36 L 79.5 24.5 Z"
            className="text-black dark:text-white"
            fill="currentColor"
          />
          <path d="M 30.5 63.5 L 54.5 33.5 L 61.5 27.5 L 63.5 27.5 L 64 28.5 L 38.5 63.5 Z" fill="#00C7E8" />
        </g>
        {/* Wordmark */}
        <g transform="translate(0, 128)">
          <text
            x="160"
            y="28"
            textAnchor="middle"
            fontFamily="ui-sans-serif, system-ui, sans-serif"
            fontWeight="800"
            fontSize="28"
            letterSpacing="8"
            fill="currentColor"
            className="fill-black dark:fill-white"
          >
            DEVZARD
          </text>
          <text
            x="160"
            y="48"
            textAnchor="middle"
            fontFamily="ui-monospace, monospace"
            fontSize="9"
            letterSpacing="2.5"
            fill="#00C7E8"
            fontWeight="600"
          >
            WHERE TALENT MEETS OPPORTUNITY
          </text>
        </g>
      </svg>
    </div>
  );
}
