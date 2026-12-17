import { type ReactNode } from 'react';

interface SectionHeaderProps {
  index: string;
  label: string;
  title: ReactNode;
  description?: string;
  align?: 'left' | 'center';
  rightSlot?: ReactNode;
}

export function SectionHeader({
  index,
  label,
  title,
  description,
  align = 'left',
  rightSlot,
}: SectionHeaderProps) {
  if (align === 'center') {
    return (
      <div className="max-w-2xl mx-auto text-left sm:text-center">
        <div className="inline-flex items-center gap-2.5 sm:gap-3">
          <span className="inline-flex items-center justify-center px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md bg-[#0F291E] text-[#F6E2B3] border border-[#D4A03E]/35 font-mono text-[11px] sm:text-xs font-bold tracking-[0.06em] tabular-nums shadow-xs">
            {index}
          </span>
          <span className="text-[11px] sm:text-[13px] font-semibold uppercase tracking-[0.14em] sm:tracking-[0.16em] text-[#991B1B]">
            {label}
          </span>
        </div>

        <h2 className="mt-2.5 sm:mt-5 text-[1.35rem] sm:text-3xl lg:text-[2.45rem] font-bold tracking-[-0.01em] leading-[1.28] text-[#141A17]">
          {title}
        </h2>

        {description && (
          <p className="mt-2 sm:mt-4 text-xs sm:text-base text-[#4A5550] leading-[1.68] sm:leading-[1.75] tracking-[0.012em]">
            {description}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-2.5 sm:space-y-4">
      {/* Structural section index rail in Evergreen & Brushed Gold */}
      <div className="flex items-center gap-2.5 sm:gap-3.5">
        <span className="inline-flex items-center justify-center px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md bg-[#0F291E] text-[#F6E2B3] border border-[#D4A03E]/35 font-mono text-[11px] sm:text-xs font-bold tracking-[0.06em] tabular-nums shrink-0 shadow-xs">
          {index}
        </span>
        <span className="text-[11px] sm:text-[13px] font-semibold uppercase tracking-[0.14em] sm:tracking-[0.16em] text-[#991B1B] whitespace-nowrap">
          {label}
        </span>
        <span
          aria-hidden="true"
          className="h-px flex-1 bg-gradient-to-r from-[#D4A03E]/65 via-[#E5DDD2] to-transparent"
        />
      </div>

      {/* Main Heading + Optional Right Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3.5 sm:gap-6">
        <div className="max-w-2xl">
          <h2 className="text-[1.35rem] sm:text-3xl lg:text-[2.45rem] font-bold tracking-[-0.01em] leading-[1.28] text-[#141A17]">
            {title}
          </h2>
          {description && (
            <p className="mt-2 sm:mt-3.5 text-xs sm:text-base text-[#4A5550] leading-[1.65] sm:leading-[1.75] tracking-[0.012em]">
              {description}
            </p>
          )}
        </div>

        {rightSlot && <div className="shrink-0">{rightSlot}</div>}
      </div>
    </div>
  );
}
