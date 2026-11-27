import React from 'react';

interface BrandLogoProps {
  compact?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ compact = false }) => {
  return (
    <div className="flex items-center gap-3 select-none">
      <svg
        width={compact ? 32 : 38}
        height={compact ? 32 : 38}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Chamfered outer architectural frame */}
        <path
          d="M12 4H52L60 12V52L52 60H12L4 52V12L12 4Z"
          fill="#141923"
          stroke="#F59E0B"
          strokeWidth="2.5"
        />
        {/* Left & Right N Pillars */}
        <rect x="16" y="16" width="7" height="32" fill="#F8FAFC" />
        <rect x="41" y="16" width="7" height="32" fill="#F8FAFC" />
        {/* Amber diagonal signal prism */}
        <polygon points="18,16 25,16 46,48 39,48" fill="#F59E0B" />
        {/* Broadcast wave accent */}
        <path
          d="M44 15C48.5 15 51 17.5 51 22"
          stroke="#F59E0B"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>

      <div className="flex flex-col leading-none">
        <span className="font-display text-sm sm:text-base font-bold tracking-tight text-white whitespace-nowrap">
          NSTD <span className="text-amber-400">MEDIA SOLUSTION</span>
        </span>
        {!compact && (
          <span className="text-[11px] font-medium text-slate-400 mt-1 whitespace-nowrap">
            Kantor Virtual 3D · Tata Ruang Terpadu
          </span>
        )}
      </div>
    </div>
  );
};
