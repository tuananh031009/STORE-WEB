import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';

interface RobiMiniAvatarProps {
  className?: string;
}

/** Compact animated SVG head of Robi for the Chat Window header */
export function RobiMiniAvatar({ className = 'w-9 h-9' }: RobiMiniAvatarProps) {
  const [blinking, setBlinking] = useState(false);

  useEffect(() => {
    let blinkTimeout = 0;
    const interval = window.setInterval(() => {
      setBlinking(true);
      blinkTimeout = window.setTimeout(() => setBlinking(false), 160);
    }, 3200);
    return () => {
      window.clearInterval(interval);
      window.clearTimeout(blinkTimeout);
    };
  }, []);

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id="robiMiniShell" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="55%" stopColor="#F1F5F9" />
          <stop offset="100%" stopColor="#CBD5E1" />
        </linearGradient>
        <linearGradient id="robiMiniBlue" x1="0" y1="0" x2="0" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#1D4ED8" />
        </linearGradient>
      </defs>

      {/* Antenna */}
      <line x1="32" y1="15" x2="32" y2="7" stroke="#2563EB" strokeWidth="2.8" strokeLinecap="round" />
      <circle cx="32" cy="6" r="3.6" fill="#22D3EE" className="robi-antenna" />

      {/* Headphones / Ear Cups */}
      <rect x="4" y="25" width="8" height="16" rx="4" fill="url(#robiMiniBlue)" />
      <rect x="52" y="25" width="8" height="16" rx="4" fill="url(#robiMiniBlue)" />

      {/* Rounded White Metallic Head */}
      <rect
        x="10"
        y="14"
        width="44"
        height="38"
        rx="17"
        fill="url(#robiMiniShell)"
        stroke="#94A3B8"
        strokeWidth="1.4"
      />
      {/* Top specular highlight */}
      <path d="M20 19C25 16.5 39 16.5 44 19" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" opacity="0.9" />

      {/* Dark Digital Visor Screen */}
      <rect x="16" y="22" width="32" height="22" rx="9" fill="#0F172A" />

      {/* Glowing Cyan LED Eyes */}
      {blinking ? (
        <>
          <line x1="21.5" y1="33" x2="28.5" y2="33" stroke="#22D3EE" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="35.5" y1="33" x2="42.5" y2="33" stroke="#22D3EE" strokeWidth="2.4" strokeLinecap="round" />
        </>
      ) : (
        <>
          <ellipse cx="25" cy="32.5" rx="3.4" ry="4.1" fill="#22D3EE" />
          <ellipse cx="39" cy="32.5" rx="3.4" ry="4.1" fill="#22D3EE" />
          <circle cx="26.1" cy="31" r="1.1" fill="#ECFEFF" />
          <circle cx="40.1" cy="31" r="1.1" fill="#ECFEFF" />
        </>
      )}

      {/* Subtle LED smile */}
      <path d="M29 39.2Q32 41.2 35 39.2" stroke="#38BDF8" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

interface RobotMascotProps {
  onClick: () => void;
  nudgeMessage: string | null;
  onDismissNudge: () => void;
  hasUnreadHint?: boolean;
}

export function RobotMascot({
  onClick,
  nudgeMessage,
  onDismissNudge,
  hasUnreadHint = false,
}: RobotMascotProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [eyeOffset, setEyeOffset] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const [isBlinking, setIsBlinking] = useState(false);
  const [scrollBounce, setScrollBounce] = useState(0);

  // Natural automatic eye blink every ~3 seconds
  useEffect(() => {
    let closeTimer = 0;
    const interval = window.setInterval(() => {
      setIsBlinking(true);
      closeTimer = window.setTimeout(() => setIsBlinking(false), 155);
    }, 3000);
    return () => {
      window.clearInterval(interval);
      window.clearTimeout(closeTimer);
    };
  }, []);

  // Mouse cursor tracking for glowing LED eyes (clamped max ±5px, PC/Desktop)
  useEffect(() => {
    let rafId = 0;

    const handleMouseMove = (event: MouseEvent) => {
      window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(() => {
        const el = containerRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height * 0.36;

        const dx = event.clientX - centerX;
        const dy = event.clientY - centerY;
        const dist = Math.hypot(dx, dy) || 1;
        const maxOffset = 5;
        const factor = Math.min(1, dist / 240);

        setEyeOffset({
          x: Number(((dx / dist) * maxOffset * factor).toFixed(2)),
          y: Number(((dy / dist) * maxOffset * factor).toFixed(2)),
        });
      });
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  // Gentle scroll-follow bounce reaction (non-jarring vertical lag)
  useEffect(() => {
    let lastY = window.scrollY;
    let resetTimer = 0;

    const onScroll = () => {
      const currentY = window.scrollY;
      const delta = currentY - lastY;
      lastY = currentY;
      const clamped = Math.max(-9, Math.min(9, delta * 0.22));
      setScrollBounce(clamped);

      window.clearTimeout(resetTimer);
      resetTimer = window.setTimeout(() => {
        setScrollBounce(0);
      }, 220);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.clearTimeout(resetTimer);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      style={{
        transform: `translate3d(0, ${scrollBounce}px, 0)`,
        transition: 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
      className="fixed right-3.5 sm:right-4 bottom-[74px] sm:bottom-[82px] z-50 flex flex-col items-end pointer-events-none select-none"
    >
      {/* Context-Aware Speech Bubble Nudge */}
      {nudgeMessage && (
        <div
          role="status"
          aria-live="polite"
          className="pet-bubble-in pointer-events-auto relative mb-2.5 max-w-[235px] sm:max-w-[260px] rounded-2xl rounded-br-sm bg-white/98 backdrop-blur-md border border-[#2563EB]/25 shadow-[0_14px_34px_-12px_rgba(15,23,42,0.28)] pl-3.5 pr-8 py-2.5 text-left"
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDismissNudge();
            }}
            aria-label="Đóng gợi ý Robi"
            className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 inline-flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onClick}
            className="text-left block w-full cursor-pointer focus-visible:outline-none"
          >
            <span className="block text-[10px] font-bold uppercase tracking-wider text-[#2563EB] mb-0.5">
              Bé Robot AI Robi
            </span>
            <span className="block text-xs font-medium text-slate-800 leading-snug">
              {nudgeMessage}
            </span>
          </button>
          {/* Speech tail */}
          <span
            aria-hidden="true"
            className="absolute -bottom-1.5 right-5 w-3 h-3 rotate-45 bg-white border-r border-b border-[#2563EB]/25"
          />
        </div>
      )}

      {/* DESKTOP (>= 1024px): Full-body cute interactive SVG Robot Mascot (~128px tall) */}
      <button
        type="button"
        onClick={onClick}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        aria-label="Mở khung trò chuyện với Bé Robot AI Robi"
        title="Nhấp để trò chuyện cùng Bé Robot AI Robi"
        className="hidden lg:flex pointer-events-auto group relative flex-col items-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded-3xl"
      >
        {/* Subtle luminous white + cyan halo so Robi stands out cleanly on light or dark sections */}
        <span
          aria-hidden="true"
          className="absolute inset-2 rounded-full bg-white/75 blur-xl group-hover:bg-sky-100/90 transition-colors duration-300"
        />

        <div className="robi-float robi-playful-hover relative w-[112px] h-[132px] drop-shadow-[0_12px_18px_rgba(15,23,42,0.22)]">
          <svg
            viewBox="0 0 120 142"
            fill="none"
            className="w-full h-full overflow-visible"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="robiWhiteBody" x1="20" y1="18" x2="100" y2="112" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="52%" stopColor="#F8FAFC" />
                <stop offset="100%" stopColor="#CBD5E1" />
              </linearGradient>
              <linearGradient id="robiTechBlue" x1="12" y1="20" x2="108" y2="115" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#3B82F6" />
                <stop offset="55%" stopColor="#2563EB" />
                <stop offset="100%" stopColor="#1D4ED8" />
              </linearGradient>
              <linearGradient id="robiVisor" x1="28" y1="30" x2="92" y2="66" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#1E293B" />
                <stop offset="100%" stopColor="#090D16" />
              </linearGradient>
              <radialGradient id="robiThrusterFlame" cx="50%" cy="30%" r="65%">
                <stop offset="0%" stopColor="#A5F3FC" />
                <stop offset="55%" stopColor="#38BDF8" stopOpacity="0.75" />
                <stop offset="100%" stopColor="#2563EB" stopOpacity="0" />
              </radialGradient>
              <filter id="robiLedGlow" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="1.8" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Soft Ground Shadow */}
            <ellipse cx="60" cy="135" rx="26" ry="5" fill="#0F172A" opacity="0.16" />

            {/* Glowing Lower Hover Thruster Cushion */}
            <g className="robi-thruster">
              <ellipse cx="60" cy="121" rx="20" ry="11" fill="url(#robiThrusterFlame)" />
              <ellipse cx="60" cy="117" rx="11" ry="4.5" fill="#CFFAFE" opacity="0.9" />
            </g>

            {/* Antenna Stem & Glowing Cyan Beacon */}
            <path d="M60 22V11" stroke="#2563EB" strokeWidth="3.5" strokeLinecap="round" />
            <g className="robi-antenna">
              <circle cx="60" cy="8.5" r="7.5" fill="#22D3EE" opacity="0.28" />
              <circle cx="60" cy="8.5" r="4.4" fill="#22D3EE" stroke="#E0F2FE" strokeWidth="1.2" />
            </g>

            {/* Left Arm (gentle resting curve) */}
            <path
              d="M29 82C19 84 16 95 22 101C25 104 30 101 32 96"
              fill="url(#robiWhiteBody)"
              stroke="#94A3B8"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <circle cx="23" cy="99" r="4.2" fill="url(#robiTechBlue)" />

            {/* Right Arm — Waves happily on hover */}
            <g className={isHovered ? 'robi-wave-arm' : ''}>
              <path
                d={
                  isHovered
                    ? 'M91 81C101 73 108 62 104 54C101 49 95 51 92 58'
                    : 'M91 82C101 84 104 95 98 101C95 104 90 101 88 96'
                }
                fill="url(#robiWhiteBody)"
                stroke="#94A3B8"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
              <circle
                cx={isHovered ? 102 : 97}
                cy={isHovered ? 55 : 99}
                r="4.4"
                fill="url(#robiTechBlue)"
              />
            </g>

            {/* Compact Rounded Robot Torso */}
            <path
              d="M34 75C34 69 40 66 60 66C80 66 86 69 86 75L82 105C80.5 113 72 117 60 117C48 117 39.5 113 38 105L34 75Z"
              fill="url(#robiWhiteBody)"
              stroke="#94A3B8"
              strokeWidth="1.6"
            />
            {/* Chest Tech Blue Collar & Heart-Core LED */}
            <path d="M41 74H79" stroke="#2563EB" strokeWidth="3" strokeLinecap="round" />
            <rect x="47" y="83" width="26" height="15" rx="7.5" fill="#0F172A" />
            <circle cx="54" cy="90.5" r="2.4" fill="#22D3EE" />
            <rect x="59.5" y="88.5" width="9" height="4" rx="2" fill="#38BDF8" opacity="0.85" />
            {/* Lower Thruster Nozzle Ring */}
            <ellipse cx="60" cy="115.5" rx="14" ry="3.5" fill="url(#robiTechBlue)" />

            {/* Headphones / Ear Cups */}
            <rect x="13" y="34" width="11" height="23" rx="5.5" fill="url(#robiTechBlue)" />
            <rect x="15.5" y="39" width="3" height="13" rx="1.5" fill="#93C5FD" opacity="0.85" />
            <rect x="96" y="34" width="11" height="23" rx="5.5" fill="url(#robiTechBlue)" />
            <rect x="101.5" y="39" width="3" height="13" rx="1.5" fill="#93C5FD" opacity="0.85" />

            {/* Round Metallic White Head */}
            <rect
              x="21"
              y="19"
              width="78"
              height="53"
              rx="25"
              fill="url(#robiWhiteBody)"
              stroke="#94A3B8"
              strokeWidth="1.8"
            />
            {/* Glossy Top Shell Reflection */}
            <path
              d="M36 25C44 21.5 76 21.5 84 25"
              stroke="#FFFFFF"
              strokeWidth="3.2"
              strokeLinecap="round"
              opacity="0.92"
            />

            {/* Digital Dark Visor Face Screen */}
            <rect
              x="29"
              y="28"
              width="62"
              height="36"
              rx="15"
              fill="url(#robiVisor)"
              stroke="#334155"
              strokeWidth="1.2"
            />

            {/* Subtle Glass Screen Glare */}
            <path
              d="M36 33.5C41 31.2 49 30.8 55 31.3"
              stroke="#FFFFFF"
              strokeWidth="1.8"
              strokeLinecap="round"
              opacity="0.22"
            />

            {/* Glowing Cyan LED Eyes (Track Cursor ±5px, Blink ~3s, Happy ^ ^ on Hover) */}
            <g
              transform={`translate(${eyeOffset.x}, ${eyeOffset.y})`}
              filter="url(#robiLedGlow)"
            >
              {isHovered ? (
                <>
                  {/* Happy squinting ^ ^ LED eyes */}
                  <path
                    d="M39 46.5Q45.5 39 52 46.5"
                    stroke="#22D3EE"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                    fill="none"
                  />
                  <path
                    d="M68 46.5Q74.5 39 81 46.5"
                    stroke="#22D3EE"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                    fill="none"
                  />
                  {/* Rosy digital blush cheeks */}
                  <ellipse cx="38" cy="52" rx="3.4" ry="1.8" fill="#F472B6" opacity="0.7" />
                  <ellipse cx="82" cy="52" rx="3.4" ry="1.8" fill="#F472B6" opacity="0.7" />
                </>
              ) : isBlinking ? (
                <>
                  <line x1="40" y1="45" x2="51" y2="45" stroke="#22D3EE" strokeWidth="3.2" strokeLinecap="round" />
                  <line x1="69" y1="45" x2="80" y2="45" stroke="#22D3EE" strokeWidth="3.2" strokeLinecap="round" />
                </>
              ) : (
                <>
                  <ellipse cx="45.5" cy="44.5" rx="5.2" ry="6.2" fill="#22D3EE" />
                  <ellipse cx="74.5" cy="44.5" rx="5.2" ry="6.2" fill="#22D3EE" />
                  <circle cx="47.2" cy="42.2" r="1.8" fill="#ECFEFF" />
                  <circle cx="76.2" cy="42.2" r="1.8" fill="#ECFEFF" />
                </>
              )}

              {/* Friendly LED Smile */}
              <path
                d={isHovered ? 'M53 53.5Q60 59.5 67 53.5' : 'M55 54Q60 57.2 65 54'}
                stroke="#38BDF8"
                strokeWidth="2.2"
                strokeLinecap="round"
                fill="none"
              />
            </g>
          </svg>
        </div>

        {/* Crisp compact pill label under Robi */}
        <span className="-mt-1 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#0F172A]/92 text-white text-[11px] font-bold tracking-wide shadow-md border border-[#38BDF8]/40 group-hover:bg-[#1D4ED8] transition-colors">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span>Hỏi Robi AI</span>
        </span>

        {hasUnreadHint && (
          <span
            aria-hidden="true"
            className="absolute top-2 right-2 w-3.5 h-3.5 rounded-full bg-rose-500 ring-2 ring-white animate-pulse"
          />
        )}
      </button>

      {/* MOBILE (< 1024px): Compact circular 60x60 floating Robot bubble */}
      <button
        type="button"
        onClick={onClick}
        aria-label="Mở khung trò chuyện với Bé Robot AI Robi"
        className="lg:hidden pointer-events-auto robi-float relative w-[60px] h-[60px] rounded-full bg-gradient-to-br from-white via-[#F8FAFC] to-[#DBEAFE] border-2 border-[#2563EB] shadow-[0_12px_28px_-6px_rgba(37,99,235,0.48)] flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
      >
        <RobiMiniAvatar className="w-11 h-11" />
        <span
          aria-hidden="true"
          className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-400 ring-2 ring-white"
        />
      </button>
    </div>
  );
}
