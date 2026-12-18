import { useRef, useState, useCallback, type ReactNode, type MouseEvent } from 'react';
import type { StoreTemplate } from '../data/templates';

interface MagneticProps {
  children: ReactNode;
  strength?: number;
  className?: string;
}

/**
 * Magnetic cursor-pull container: gently shifts its child a small distance
 * toward the mouse cursor using GPU-composited translate3d, and snaps back cleanly on leave.
 */
export function Magnetic({ children, strength = 10, className = '' }: MagneticProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);

  const handleMouseMove = useCallback(
    (e: MouseEvent<HTMLDivElement>) => {
      if (!ref.current) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      const rect = ref.current.getBoundingClientRect();
      const relX = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
      const relY = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);

      const clampedX = Math.max(-1, Math.min(1, relX));
      const clampedY = Math.max(-1, Math.min(1, relY));

      setOffset({
        x: Math.round(clampedX * strength * 10) / 10,
        y: Math.round(clampedY * strength * 10) / 10,
      });
    },
    [strength],
  );

  const handleMouseEnter = useCallback(() => {
    setIsHovering(true);
  }, []);

  const handleMouseLeave = useCallback(() => {
    setIsHovering(false);
    setOffset({ x: 0, y: 0 });
  }, []);

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={`inline-block ${className}`}
    >
      <div
        style={{
          transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
          transition: isHovering
            ? 'transform 110ms cubic-bezier(0.16, 1, 0.3, 1)'
            : 'transform 280ms cubic-bezier(0.16, 1, 0.3, 1)',
          willChange: 'transform',
        }}
      >
        {children}
      </div>
    </div>
  );
}

/**
 * Custom geometric brand icon for each demo website template.
 */
export function StoreBrandLogoMark({
  templateId,
  className = 'w-9 h-9',
}: {
  templateId: StoreTemplate['id'];
  className?: string;
}) {
  if (templateId === 'wholesale-fashion') {
    return (
      <span
        className={`${className} rounded-xl bg-slate-900 text-white inline-flex items-center justify-center shrink-0 shadow-xs`}
        aria-hidden="true"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
          <path
            d="M12 5.5C12 4.4 12.9 3.5 14 3.5C15.1 3.5 16 4.4 16 5.5C16 6.4 15.3 7.1 14.3 7.4L12 8.2V10"
            stroke="#93C5FD"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M4.5 16.5L12 10.5L19.5 16.5C20 16.9 19.7 17.8 19 17.8H5C4.3 17.8 4 16.9 4.5 16.5Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    );
  }

  if (templateId === 'tech-store') {
    return (
      <span
        className={`${className} rounded-xl bg-blue-600 text-white inline-flex items-center justify-center shrink-0 shadow-xs`}
        aria-hidden="true"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
          <rect x="6.5" y="3" width="11" height="18" rx="2.6" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="12" cy="17.2" r="1" fill="currentColor" />
          <path d="M10 6H14" stroke="#BFDBFE" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </span>
    );
  }

  if (templateId === 'local-brand') {
    return (
      <span
        className={`${className} rounded-xl bg-stone-900 text-stone-50 inline-flex items-center justify-center shrink-0 shadow-xs`}
        aria-hidden="true"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
          <path
            d="M5 18V6L12 13L19 6V18"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M9.5 18H14.5" stroke="#D6C5B0" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </span>
    );
  }

  if (templateId === 'portfolio-free') {
    return (
      <span
        className={`${className} rounded-xl bg-indigo-600 text-white inline-flex items-center justify-center shrink-0 shadow-xs`}
        aria-hidden="true"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
          <rect x="4" y="4" width="7" height="7" rx="1.8" stroke="currentColor" strokeWidth="1.8" />
          <rect x="13" y="4" width="7" height="7" rx="1.8" stroke="#C7D2FE" strokeWidth="1.8" />
          <rect x="4" y="13" width="16" height="7" rx="1.8" stroke="currentColor" strokeWidth="1.8" />
        </svg>
      </span>
    );
  }

  if (templateId === 'teacher-free') {
    return (
      <span
        className={`${className} rounded-xl bg-teal-700 text-white inline-flex items-center justify-center shrink-0 shadow-xs`}
        aria-hidden="true"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
          <path d="M3 9L12 4.5L21 9L12 13.5L3 9Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M6.5 11.2V16C6.5 17.4 9 18.8 12 18.8C15 18.8 17.5 17.4 17.5 16V11.2" stroke="#99F6E4" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </span>
    );
  }

  if (templateId === 'cafe-menu-free') {
    return (
      <span
        className={`${className} rounded-xl bg-amber-800 text-amber-50 inline-flex items-center justify-center shrink-0 shadow-xs`}
        aria-hidden="true"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
          <path d="M5 9H15.5V14.5C15.5 17 13.5 19 11 19H9.5C7 19 5 17 5 14.5V9Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M15.5 10.5H17.5C18.9 10.5 20 11.6 20 13C20 14.4 18.9 15.5 17.5 15.5H15.5" stroke="#FDE68A" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M8.5 5.5V6.5M12 5V6.5" stroke="#FDE68A" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </span>
    );
  }

  if (templateId === 'teacher-pro') {
    return (
      <span
        className={`${className} rounded-xl bg-blue-700 text-white inline-flex items-center justify-center shrink-0 shadow-xs`}
        aria-hidden="true"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
          <rect x="3.5" y="4.5" width="17" height="12.5" rx="2.2" stroke="currentColor" strokeWidth="1.8" />
          <path d="M10.2 8.5L14.5 10.8L10.2 13.1V8.5Z" fill="#BFDBFE" />
          <path d="M8 20H16" stroke="#BFDBFE" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </span>
    );
  }

  if (templateId === 'spa-booking') {
    return (
      <span
        className={`${className} rounded-xl bg-rose-800 text-rose-50 inline-flex items-center justify-center shrink-0 shadow-xs`}
        aria-hidden="true"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
          <path
            d="M12 4.5C14.2 7.2 15.3 9.5 15.3 12C15.3 14.2 13.8 16 12 16C10.2 16 8.7 14.2 8.7 12C8.7 9.5 9.8 7.2 12 4.5Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M5 12.5C7.2 12.5 9.2 14 10.2 16.2C7.4 16.5 5.4 15 5 12.5ZM19 12.5C16.8 12.5 14.8 14 13.8 16.2C16.6 16.5 18.6 15 19 12.5Z"
            stroke="#FECDD3"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    );
  }

  if (templateId === 'food-order') {
    return (
      <span
        className={`${className} rounded-xl bg-green-700 text-white inline-flex items-center justify-center shrink-0 shadow-xs`}
        aria-hidden="true"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
          <path d="M4.5 13H19.5C19.5 16.8 16.3 19.5 12 19.5C7.7 19.5 4.5 16.8 4.5 13Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M8.5 9.5C8.5 7.5 10.2 6 12 6C13.8 6 15.5 7.5 15.5 9.5" stroke="#BBF7D0" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </span>
    );
  }

  if (templateId === 'product-launch') {
    return (
      <span
        className={`${className} rounded-xl bg-gradient-to-br from-sky-500 to-cyan-600 text-white inline-flex items-center justify-center shrink-0 shadow-xs`}
        aria-hidden="true"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
          <path d="M4 9.5H14.5C16.2 9.5 17.5 8.2 17.5 6.5C17.5 4.8 16.2 3.5 14.5 3.5C13.2 3.5 12.1 4.3 11.7 5.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M3 13.5H17.5C19.2 13.5 20.5 14.8 20.5 16.5C20.5 18.2 19.2 19.5 17.5 19.5C16.1 19.5 15 18.6 14.6 17.4" stroke="#E0F2FE" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M5 17H11.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </span>
    );
  }

  if (templateId === 'app-showcase') {
    return (
      <span
        className={`${className} rounded-xl bg-gradient-to-br from-blue-600 via-indigo-600 to-cyan-500 text-white inline-flex items-center justify-center shrink-0 shadow-xs`}
        aria-hidden="true"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
          <rect x="6" y="3.5" width="12" height="17" rx="2.8" stroke="currentColor" strokeWidth="1.8" />
          <path d="M9.5 12.5L11.5 10.5L13.2 12L15.2 9.2" stroke="#67E8F9" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M10.2 17H13.8" stroke="#DBEAFE" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      </span>
    );
  }

  if (templateId === 'flagship-luxury') {
    return (
      <span
        className={`${className} rounded-xl bg-[#111111] text-white inline-flex items-center justify-center shrink-0 shadow-xs border border-[#9A7B4F]/40`}
        aria-hidden="true"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
          <path d="M7.5 5.5V18.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="square" />
          <path d="M16.5 5.5L9.5 12L17 18.5" stroke="#C9AE82" strokeWidth="1.9" strokeLinecap="square" strokeLinejoin="miter" />
        </svg>
      </span>
    );
  }

  if (templateId === 'brand-showcase') {
    return (
      <span
        className={`${className} rounded-xl bg-[#1B3B2B] text-[#F8F6F2] inline-flex items-center justify-center shrink-0 shadow-xs border border-[#A67C52]/55`}
        aria-hidden="true"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
          <path d="M5.5 6.5L10.2 17.5L14.8 6.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M14.5 17.5H19" stroke="#D9B98E" strokeWidth="1.75" strokeLinecap="round" />
          <path d="M14.5 11.5V17.5" stroke="#D9B98E" strokeWidth="1.75" strokeLinecap="round" />
        </svg>
      </span>
    );
  }

  return (
    <span
      className={`${className} rounded-xl bg-emerald-700 text-white inline-flex items-center justify-center shrink-0 shadow-xs`}
      aria-hidden="true"
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <path
          d="M12 3.8C12 3.8 6.5 10.2 6.5 14.3C6.5 17.5 8.95 20 12 20C15.05 20 17.5 17.5 17.5 14.3C17.5 10.2 12 3.8 12 3.8Z"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path d="M12 10.5V16.5" stroke="#A7F3D0" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    </span>
  );
}
