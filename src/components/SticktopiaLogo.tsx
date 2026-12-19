import React from 'react';

interface LogoProps {
  compact?: boolean;
  className?: string;
}

export const SticktopiaLogo: React.FC<LogoProps> = ({ compact = false, className = '' }) => {
  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border-[2.5px] border-[#5B425E] bg-gradient-to-br from-[#C4B5FD] via-[#F9A8D4] to-[#FDE047] shadow-[0_3px_0_#5B425E]">
        <img src="/icons/icon.svg" alt="TJ Sticktopia" className="h-9 w-9" draggable={false} />
      </div>
      {!compact && (
        <div className="flex flex-col leading-tight">
          <span className="font-display text-xl font-bold tracking-tight text-[#3B2354]">
            TJ <span className="text-[#9F7AEA]">Stick</span>
            <span className="text-[#EC4899]">topia</span>
          </span>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#7C5B82]">
            Build • Stick • Play
          </span>
        </div>
      )}
    </div>
  );
};
