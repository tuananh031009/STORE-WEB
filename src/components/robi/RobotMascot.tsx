import { useEffect, useId, useRef, useState } from 'react';
import { X } from 'lucide-react';

interface RobiMiniAvatarProps {
  className?: string;
}

/** Compact animated SVG head of Robi wearing a festive Christmas Santa hat (for Mobile Bubble & Chat Header) */
export function RobiMiniAvatar({ className = 'w-9 h-9' }: RobiMiniAvatarProps) {
  const uid = useId().replace(/:/g, '');
  const [blinking, setBlinking] = useState(false);

  useEffect(() => {
    let blinkTimeout = 0;
    const interval = window.setInterval(() => {
      setBlinking(true);
      blinkTimeout = window.setTimeout(() => setBlinking(false), 160);
    }, 3100);
    return () => {
      window.clearInterval(interval);
      window.clearTimeout(blinkTimeout);
    };
  }, []);

  return (
    <svg
      viewBox="0 0 72 72"
      fill="none"
      aria-hidden="true"
      className={`${className} overflow-visible`}
    >
      <defs>
        <linearGradient id={`miniShell-${uid}`} x1="12" y1="18" x2="60" y2="66" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="55%" stopColor="#F1F5F9" />
          <stop offset="100%" stopColor="#CBD5E1" />
        </linearGradient>
        <linearGradient id={`miniBlue-${uid}`} x1="0" y1="20" x2="0" y2="66" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#1D4ED8" />
        </linearGradient>
        <linearGradient id={`miniHatRed-${uid}`} x1="18" y1="4" x2="54" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#EF4444" />
          <stop offset="55%" stopColor="#DC2626" />
          <stop offset="100%" stopColor="#991B1B" />
        </linearGradient>
      </defs>

      {/* Headphones / Ear Cups */}
      <rect x="6" y="33" width="8.5" height="17" rx="4.25" fill={`url(#miniBlue-${uid})`} />
      <rect x="57.5" y="33" width="8.5" height="17" rx="4.25" fill={`url(#miniBlue-${uid})`} />
      <rect x="8" y="37" width="2.2" height="9" rx="1.1" fill="#BAE6FD" opacity="0.85" />
      <rect x="61.8" y="37" width="2.2" height="9" rx="1.1" fill="#BAE6FD" opacity="0.85" />

      {/* Rounded White Metallic Head */}
      <rect
        x="13"
        y="22"
        width="46"
        height="40"
        rx="18"
        fill={`url(#miniShell-${uid})`}
        stroke="#94A3B8"
        strokeWidth="1.4"
      />

      {/* Dark Digital Visor Screen */}
      <rect x="19" y="31" width="34" height="23" rx="9.5" fill="#0F172A" />

      {/* Glowing Cyan LED Eyes */}
      {blinking ? (
        <>
          <line x1="25" y1="42" x2="32" y2="42" stroke="#22D3EE" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="40" y1="42" x2="47" y2="42" stroke="#22D3EE" strokeWidth="2.5" strokeLinecap="round" />
        </>
      ) : (
        <>
          <ellipse cx="28.5" cy="41.5" rx="3.5" ry="4.2" fill="#22D3EE" />
          <ellipse cx="43.5" cy="41.5" rx="3.5" ry="4.2" fill="#22D3EE" />
          <circle cx="29.6" cy="40" r="1.2" fill="#ECFEFF" />
          <circle cx="44.6" cy="40" r="1.2" fill="#ECFEFF" />
        </>
      )}

      {/* Subtle rosy cheeks & smile */}
      <ellipse cx="24" cy="47.2" rx="2.1" ry="1.1" fill="#F472B6" opacity="0.55" />
      <ellipse cx="48" cy="47.2" rx="2.1" ry="1.1" fill="#F472B6" opacity="0.55" />
      <path d="M32.8 48.2Q36 50.6 39.2 48.2" stroke="#38BDF8" strokeWidth="1.7" strokeLinecap="round" />

      {/* Festive Mini Christmas Santa Hat */}
      <g className="robi-hat-sway">
        {/* Red Velvet Hat Cone curving playfully to the right */}
        <path
          d="M17 24.5C21 10 34 3.5 47 7.5C54 9.7 59 15 61.5 21C56.5 18.5 52 19 48.5 22.5L17 24.5Z"
          fill={`url(#miniHatRed-${uid})`}
          stroke="#7F1D1D"
          strokeWidth="1"
          strokeLinejoin="round"
        />
        {/* Soft highlight on hat fold */}
        <path
          d="M24 19C29 11.5 38 9 46.5 10.5"
          stroke="#FCA5A5"
          strokeWidth="1.6"
          strokeLinecap="round"
          opacity="0.65"
        />
        {/* Fluffy White Fur Trim */}
        <rect
          x="13.5"
          y="21"
          width="42"
          height="8.5"
          rx="4.25"
          fill="#FFFFFF"
          stroke="#CBD5E1"
          strokeWidth="1"
        />
        {/* Cute Holly Leaf & Gold Berry on Brim */}
        <path d="M20 22.5C18 19.5 22 18.5 24 21.5C22.5 22.8 21 23 20 22.5Z" fill="#15803D" />
        <path d="M24.2 22.2C26.5 19.5 29.2 21.5 26.8 23.5C25.5 24 24.5 23.2 24.2 22.2Z" fill="#16A34A" />
        <circle cx="24" cy="22.4" r="1.7" fill="#FACC15" />
        {/* Bouncing Pom-Pom Ball */}
        <circle
          cx="61.5"
          cy="21.5"
          r="5"
          fill="#FFFFFF"
          stroke="#CBD5E1"
          strokeWidth="1"
          className="robi-pompom-bob"
        />
      </g>
    </svg>
  );
}

interface RobotMascotProps {
  onClick: () => void;
  nudgeMessage: string | null;
  onDismissNudge: () => void;
  hasUnreadHint?: boolean;
}

type IdleMood = 'normal' | 'happy' | 'wink' | 'sparkle';

export function RobotMascot({
  onClick,
  nudgeMessage,
  onDismissNudge,
  hasUnreadHint = false,
}: RobotMascotProps) {
  const uid = useId().replace(/:/g, '');
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [eyeOffset, setEyeOffset] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const [isBlinking, setIsBlinking] = useState(false);
  const [idleMood, setIdleMood] = useState<IdleMood>('normal');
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

  // Lively cyclic micro-expressions so Robi feels truly alive even while idle
  useEffect(() => {
    const moods: IdleMood[] = ['normal', 'happy', 'normal', 'wink', 'normal', 'sparkle'];
    let step = 0;
    let resetTimer = 0;

    const interval = window.setInterval(() => {
      step = (step + 1) % moods.length;
      const nextMood = moods[step];
      setIdleMood(nextMood);

      if (nextMood !== 'normal') {
        window.clearTimeout(resetTimer);
        resetTimer = window.setTimeout(() => setIdleMood('normal'), 1900);
      }
    }, 4600);

    return () => {
      window.clearInterval(interval);
      window.clearTimeout(resetTimer);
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
        const centerY = rect.top + rect.height * 0.42;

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
      const clamped = Math.max(-11, Math.min(11, delta * 0.24));
      setScrollBounce(clamped);

      window.clearTimeout(resetTimer);
      resetTimer = window.setTimeout(() => {
        setScrollBounce(0);
      }, 240);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.clearTimeout(resetTimer);
    };
  }, []);

  const showHappyFace = isHovered || idleMood === 'happy';
  const showWinkFace = !isHovered && idleMood === 'wink';
  const showSparkleFace = !isHovered && idleMood === 'sparkle';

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
          className="pet-bubble-in pointer-events-auto relative mb-2.5 max-w-[240px] sm:max-w-[265px] rounded-2xl rounded-br-sm bg-white/98 backdrop-blur-md border border-[#D4A03E]/45 shadow-[0_14px_34px_-12px_rgba(15,23,42,0.3)] pl-3.5 pr-8 py-2.5 text-left"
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
            <span className="block text-[10px] font-bold tracking-wide text-[#B91C1C] mb-0.5">
              Bé Robot AI Robi · Noel 2026
            </span>
            <span className="block text-xs font-medium text-slate-800 leading-snug">
              {nudgeMessage}
            </span>
          </button>
          {/* Speech tail */}
          <span
            aria-hidden="true"
            className="absolute -bottom-1.5 right-5 w-3 h-3 rotate-45 bg-white border-r border-b border-[#D4A03E]/45"
          />
        </div>
      )}

      {/* DESKTOP (>= 1024px): Full-body Premium Animated Festive Robot Mascot wearing Santa Hat */}
      <button
        type="button"
        onClick={onClick}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        aria-label="Mở khung trò chuyện với Bé Robot AI Robi"
        title="Nhấp để trò chuyện cùng Bé Robot AI Robi"
        className="hidden lg:flex pointer-events-auto group relative flex-col items-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A03E] rounded-3xl"
      >
        {/* Warm Festive Champagne + Cyan Aura Halo so Robi pops cleanly on both dark pine & cream backgrounds */}
        <span
          aria-hidden="true"
          className="robi-halo-pulse absolute inset-1 rounded-full bg-gradient-to-tr from-sky-200/70 via-white/80 to-amber-200/75 blur-xl group-hover:from-rose-200/80 group-hover:to-amber-200/90 transition-colors duration-300"
        />

        <div className="robi-float robi-playful-hover relative w-[124px] h-[152px] drop-shadow-[0_14px_22px_rgba(10,30,22,0.28)]">
          <svg
            viewBox="0 0 132 162"
            fill="none"
            className="w-full h-full overflow-visible"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={`robiWhiteBody-${uid}`} x1="22" y1="30" x2="108" y2="128" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="50%" stopColor="#F8FAFC" />
                <stop offset="100%" stopColor="#CBD5E1" />
              </linearGradient>
              <linearGradient id={`robiTechBlue-${uid}`} x1="16" y1="36" x2="114" y2="128" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#38BDF8" />
                <stop offset="50%" stopColor="#2563EB" />
                <stop offset="100%" stopColor="#1E3A8A" />
              </linearGradient>
              <linearGradient id={`robiVisor-${uid}`} x1="30" y1="42" x2="98" y2="80" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#1E293B" />
                <stop offset="60%" stopColor="#0F172A" />
                <stop offset="100%" stopColor="#020617" />
              </linearGradient>
              <linearGradient id={`santaVelvet-${uid}`} x1="32" y1="4" x2="104" y2="42" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#F87171" />
                <stop offset="32%" stopColor="#DC2626" />
                <stop offset="78%" stopColor="#B91C1C" />
                <stop offset="100%" stopColor="#7F1D1D" />
              </linearGradient>
              <linearGradient id={`santaFur-${uid}`} x1="24" y1="26" x2="98" y2="42" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="70%" stopColor="#F8FAFC" />
                <stop offset="100%" stopColor="#E2E8F0" />
              </linearGradient>
              <linearGradient id={`scarfRed-${uid}`} x1="36" y1="80" x2="92" y2="102" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#DC2626" />
                <stop offset="100%" stopColor="#991B1B" />
              </linearGradient>
              <radialGradient id={`thrusterFlame-${uid}`} cx="50%" cy="25%" r="70%">
                <stop offset="0%" stopColor="#E0F2FE" />
                <stop offset="45%" stopColor="#38BDF8" stopOpacity="0.85" />
                <stop offset="80%" stopColor="#2563EB" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#2563EB" stopOpacity="0" />
              </radialGradient>
              <filter id={`ledGlow-${uid}`} x="-35%" y="-35%" width="170%" height="170%">
                <feGaussianBlur stdDeviation="2" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Floating Magical Golden & Ice Sparkles Orbiting Robi */}
            <g className="robi-sparkle-1">
              <path
                d="M15 34L17 38.5L21.5 40.5L17 42.5L15 47L13 42.5L8.5 40.5L13 38.5L15 34Z"
                fill="#FDE047"
              />
            </g>
            <g className="robi-sparkle-2">
              <path
                d="M116 64L117.6 67.6L121.2 69.2L117.6 70.8L116 74.4L114.4 70.8L110.8 69.2L114.4 67.6L116 64Z"
                fill="#38BDF8"
              />
            </g>
            <g className="robi-sparkle-3">
              <circle cx="19" cy="96" r="2.6" fill="#FDE68A" />
              <circle cx="114" cy="24" r="2.2" fill="#FEF08A" />
            </g>

            {/* Dynamic Ground Shadow syncing with Float */}
            <ellipse
              cx="66"
              cy="154"
              rx="28"
              ry="5.5"
              fill="#0F172A"
              className="robi-shadow-pulse"
            />

            {/* Glowing Lower Hover Thruster Cushion */}
            <g className="robi-thruster">
              <ellipse cx="66" cy="138" rx={isHovered ? 24 : 21} ry={isHovered ? 13 : 11} fill={`url(#thrusterFlame-${uid})`} />
              <ellipse cx="66" cy="133" rx="12" ry="4.5" fill="#ECFEFF" opacity="0.95" />
            </g>

            {/* Left Arm — Smooth Gentle Swing */}
            <g className="robi-left-arm-idle">
              <path
                d="M35 95C24 98 20 109 27 116C30 119 36 116 38 110"
                fill={`url(#robiWhiteBody-${uid})`}
                stroke="#94A3B8"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
              <circle cx="28" cy="113" r="4.6" fill={`url(#robiTechBlue-${uid})`} />
              <circle cx="26.8" cy="111.5" r="1.4" fill="#BAE6FD" />
            </g>

            {/* Right Arm — Periodically Waves Idle & Enthusiastic Wave on Hover */}
            <g className={isHovered ? 'robi-wave-arm' : 'robi-right-arm-idle'}>
              <path
                d={
                  isHovered
                    ? 'M97 94C109 85 117 73 112 64C109 59 102 61 99 69'
                    : 'M97 95C108 98 112 109 105 116C102 119 96 116 94 110'
                }
                fill={`url(#robiWhiteBody-${uid})`}
                stroke="#94A3B8"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
              <circle
                cx={isHovered ? 110 : 104}
                cy={isHovered ? 66 : 113}
                r="4.8"
                fill={`url(#robiTechBlue-${uid})`}
              />
              <circle
                cx={isHovered ? 108.8 : 102.8}
                cy={isHovered ? 64.6 : 111.5}
                r="1.4"
                fill="#BAE6FD"
              />
            </g>

            {/* Compact Rounded Pearl Robot Torso */}
            <path
              d="M40 88C40 82 46 79 66 79C86 79 92 82 92 88L88 120C86.5 128 78 132 66 132C54 132 45.5 128 44 120L40 88Z"
              fill={`url(#robiWhiteBody-${uid})`}
              stroke="#94A3B8"
              strokeWidth="1.7"
            />

            {/* Cozy Festive Red-and-Gold Knit Scarf Around Neck */}
            <g>
              {/* Fluttering Scarf Tail */}
              <g className="robi-scarf-flutter">
                <path
                  d="M78 86L90 101C91 103 89.5 105.5 87 105.5L80 105C78 105 76.5 103 76 101L73 88Z"
                  fill={`url(#scarfRed-${uid})`}
                  stroke="#7F1D1D"
                  strokeWidth="1"
                />
                {/* Golden knit stripes on scarf tail */}
                <path d="M77.5 96.5L85.5 96.5" stroke="#FDE047" strokeWidth="1.8" strokeLinecap="round" />
                <path d="M79 101.5L87.5 101.5" stroke="#FDE047" strokeWidth="1.8" strokeLinecap="round" />
              </g>
              {/* Scarf Collar Band */}
              <rect
                x="41.5"
                y="80"
                width="49"
                height="9.5"
                rx="4.75"
                fill={`url(#scarfRed-${uid})`}
                stroke="#7F1D1D"
                strokeWidth="1"
              />
              <path d="M47 84.8H85" stroke="#FDE047" strokeWidth="1.6" strokeDasharray="4 4" strokeLinecap="round" />
            </g>

            {/* Chest Sapphire Display & Pulsing AI Heart-Core */}
            <rect x="51" y="96" width="30" height="17" rx="8.5" fill="#0F172A" stroke="#334155" strokeWidth="1" />
            <g className="robi-core-beat" filter={`url(#ledGlow-${uid})`}>
              {/* Cute glowing AI heart/diamond core */}
              <path
                d="M59.5 106.8C59.5 106.8 55.5 104.2 55.5 101.8C55.5 100.5 56.6 99.6 57.8 99.6C58.6 99.6 59.2 100 59.5 100.6C59.8 100 60.4 99.6 61.2 99.6C62.4 99.6 63.5 100.5 63.5 101.8C63.5 104.2 59.5 106.8 59.5 106.8Z"
                fill="#22D3EE"
              />
            </g>
            {/* Mini glowing energy bars */}
            <rect x="66.5" y="102" width="2.4" height="5.5" rx="1.2" fill="#38BDF8" />
            <rect x="70.5" y="100" width="2.4" height="7.5" rx="1.2" fill="#FDE047" />
            <rect x="74.5" y="103" width="2.4" height="4.5" rx="1.2" fill="#38BDF8" />

            {/* Lower Thruster Nozzle Ring */}
            <ellipse cx="66" cy="130.5" rx="15" ry="3.8" fill={`url(#robiTechBlue-${uid})`} />

            {/* ANIMATED HEAD + FESTIVE SANTA HAT GROUP (Gentle Expressive Head Tilt) */}
            <g className="robi-head-tilt">
              {/* Headphones / Ear Cups with Cyan LED Accent Rings */}
              <rect x="18" y="47" width="11.5" height="24" rx="5.75" fill={`url(#robiTechBlue-${uid})`} />
              <rect x="20.5" y="52" width="3.2" height="14" rx="1.6" fill="#BAE6FD" opacity="0.9" />
              <rect x="102.5" y="47" width="11.5" height="24" rx="5.75" fill={`url(#robiTechBlue-${uid})`} />
              <rect x="108.3" y="52" width="3.2" height="14" rx="1.6" fill="#BAE6FD" opacity="0.9" />

              {/* Round Metallic Pearl-White Head */}
              <rect
                x="26"
                y="32"
                width="80"
                height="53"
                rx="25"
                fill={`url(#robiWhiteBody-${uid})`}
                stroke="#94A3B8"
                strokeWidth="1.8"
              />
              {/* Glossy Shell Highlight */}
              <path
                d="M40 38C48 34.8 82 34.8 90 38"
                stroke="#FFFFFF"
                strokeWidth="3"
                strokeLinecap="round"
                opacity="0.9"
              />

              {/* Digital Dark Visor Face Screen */}
              <rect
                x="34"
                y="41"
                width="64"
                height="36"
                rx="15.5"
                fill={`url(#robiVisor-${uid})`}
                stroke="#334155"
                strokeWidth="1.3"
              />

              {/* Glass Visor Specular Reflection */}
              <path
                d="M41 46.5C47 44 56 43.6 62 44.2"
                stroke="#FFFFFF"
                strokeWidth="1.9"
                strokeLinecap="round"
                opacity="0.24"
              />

              {/* Glowing Cyan LED Eyes (Cursor-Tracking + Blink + Cyclic Moods + Hover ^ ^) */}
              <g
                transform={`translate(${eyeOffset.x}, ${eyeOffset.y})`}
                filter={`url(#ledGlow-${uid})`}
              >
                {showHappyFace ? (
                  <>
                    {/* Joyful squinting ^ ^ LED eyes */}
                    <path
                      d="M44 59.5Q51 51.5 58 59.5"
                      stroke="#22D3EE"
                      strokeWidth="3.3"
                      strokeLinecap="round"
                      fill="none"
                    />
                    <path
                      d="M74 59.5Q81 51.5 88 59.5"
                      stroke="#22D3EE"
                      strokeWidth="3.3"
                      strokeLinecap="round"
                      fill="none"
                    />
                    {/* Warm rosy digital blush cheeks */}
                    <ellipse cx="43.5" cy="65" rx="3.8" ry="2" fill="#F472B6" opacity="0.8" />
                    <ellipse cx="88.5" cy="65" rx="3.8" ry="2" fill="#F472B6" opacity="0.8" />
                  </>
                ) : showWinkFace ? (
                  <>
                    {/* Cute Playful Wink */}
                    <ellipse cx="51" cy="57.5" rx="5.3" ry="6.3" fill="#22D3EE" />
                    <circle cx="52.8" cy="55.2" r="1.9" fill="#ECFEFF" />
                    <path
                      d="M74.5 58.5Q81 53.5 87.5 58.5"
                      stroke="#22D3EE"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                      fill="none"
                    />
                    <ellipse cx="43.5" cy="64.8" rx="3.2" ry="1.7" fill="#F472B6" opacity="0.55" />
                    <ellipse cx="88.5" cy="64.8" rx="3.2" ry="1.7" fill="#F472B6" opacity="0.7" />
                  </>
                ) : showSparkleFace ? (
                  <>
                    {/* Starry Excited Eyes */}
                    <path
                      d="M51 51L53 55.5L57.5 57.5L53 59.5L51 64L49 59.5L44.5 57.5L49 55.5L51 51Z"
                      fill="#FDE047"
                    />
                    <path
                      d="M81 51L83 55.5L87.5 57.5L83 59.5L81 64L79 59.5L74.5 57.5L79 55.5L81 51Z"
                      fill="#FDE047"
                    />
                    <ellipse cx="43.5" cy="65" rx="3.5" ry="1.8" fill="#F472B6" opacity="0.75" />
                    <ellipse cx="88.5" cy="65" rx="3.5" ry="1.8" fill="#F472B6" opacity="0.75" />
                  </>
                ) : isBlinking ? (
                  <>
                    <line x1="45" y1="58" x2="57" y2="58" stroke="#22D3EE" strokeWidth="3.2" strokeLinecap="round" />
                    <line x1="75" y1="58" x2="87" y2="58" stroke="#22D3EE" strokeWidth="3.2" strokeLinecap="round" />
                  </>
                ) : (
                  <>
                    <ellipse cx="51" cy="57.5" rx="5.4" ry="6.4" fill="#22D3EE" />
                    <ellipse cx="81" cy="57.5" rx="5.4" ry="6.4" fill="#22D3EE" />
                    <circle cx="52.8" cy="55.1" r="1.9" fill="#ECFEFF" />
                    <circle cx="82.8" cy="55.1" r="1.9" fill="#ECFEFF" />
                    <circle cx="49.2" cy="59.8" r="0.9" fill="#BAE6FD" opacity="0.85" />
                    <circle cx="79.2" cy="59.8" r="0.9" fill="#BAE6FD" opacity="0.85" />
                    <ellipse cx="43.5" cy="64.8" rx="3" ry="1.5" fill="#F472B6" opacity="0.4" />
                    <ellipse cx="88.5" cy="64.8" rx="3" ry="1.5" fill="#F472B6" opacity="0.4" />
                  </>
                )}

                {/* Friendly LED Smile */}
                <path
                  d={showHappyFace || showSparkleFace ? 'M59 66.5Q66 72.8 73 66.5' : 'M61 67Q66 70.4 71 67'}
                  stroke="#38BDF8"
                  strokeWidth="2.3"
                  strokeLinecap="round"
                  fill="none"
                />
              </g>

              {/* PLUSH CHRISTMAS SANTA HAT (MŨ NOEL) WITH SWAYING TAIL & BOUNCING POM-POM */}
              <g className="robi-hat-sway">
                {/* Main Red Velvet Santa Hat Body */}
                <path
                  d="M31 35C34 15.5 52 5.5 73 7.5C88.5 9 101 18.5 106.5 31.5C99.5 27.5 91.5 27 84.5 32.5L31 35Z"
                  fill={`url(#santaVelvet-${uid})`}
                  stroke="#7F1D1D"
                  strokeWidth="1.4"
                  strokeLinejoin="round"
                />
                {/* Soft Velvet Fold & Specular Highlight */}
                <path
                  d="M42 27C49 15.5 64 11.5 79 13.5"
                  stroke="#FCA5A5"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  opacity="0.6"
                />
                <path
                  d="M78 24C86 20 94 21 100 26"
                  stroke="#991B1B"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  opacity="0.45"
                />

                {/* Plush Scalloped Snow-White Fur Brim */}
                <path
                  d="M27 32.5C27 28.5 31 26.5 36 27.5C40 25 46.5 25 50.5 27.2C55 25 62 24.8 66.5 27C71 24.8 77.5 25.2 81.5 27.5C86 26 92 27.2 93.5 31.5C95 35.8 91.5 39.8 86.5 39.8H33.5C29 39.8 27 36.5 27 32.5Z"
                  fill={`url(#santaFur-${uid})`}
                  stroke="#CBD5E1"
                  strokeWidth="1.3"
                />
                {/* Subtle fluffy fur highlight */}
                <path
                  d="M35 31.5C45 29.5 72 29.5 84 31.5"
                  stroke="#FFFFFF"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />

                {/* Cute Festive Holly Leaves & Golden Berries pinned on Hat Brim */}
                <g>
                  <path
                    d="M39 33C34.5 28.5 38.5 24 43.5 29C42 31.8 40.5 33 39 33Z"
                    fill="#15803D"
                    stroke="#0F291E"
                    strokeWidth="0.7"
                  />
                  <path
                    d="M44.5 32.2C48 27 53 29.5 48.5 34C46.5 34.5 45 33.4 44.5 32.2Z"
                    fill="#16A34A"
                    stroke="#0F291E"
                    strokeWidth="0.7"
                  />
                  <circle cx="43.5" cy="31.8" r="2.5" fill="#EF4444" stroke="#7F1D1D" strokeWidth="0.6" />
                  <circle cx="46.2" cy="33.4" r="1.9" fill="#FACC15" stroke="#92400E" strokeWidth="0.5" />
                </g>

                {/* Fluffy Bouncing White Pom-Pom Ball at Tip */}
                <g className="robi-pompom-bob">
                  <circle
                    cx="107"
                    cy="33.5"
                    r="8.5"
                    fill={`url(#santaFur-${uid})`}
                    stroke="#CBD5E1"
                    strokeWidth="1.3"
                  />
                  <circle cx="104.5" cy="30.5" r="2.6" fill="#FFFFFF" opacity="0.95" />
                </g>
              </g>
            </g>
          </svg>
        </div>

        {/* Crisp Festive Label Under Robi */}
        <span className="-mt-1.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-[#0A291B] via-[#12422B] to-[#0A291B] text-[#FEF9E7] text-[11px] font-bold tracking-wide shadow-[0_8px_20px_-6px_rgba(10,41,27,0.55)] border border-[#D4A03E]/65 group-hover:from-[#B91C1C] group-hover:via-[#DC2626] group-hover:to-[#991B1B] transition-all">
          <span>Hỏi Robi AI</span>
        </span>

        {hasUnreadHint && (
          <span
            aria-hidden="true"
            className="absolute top-3 right-3 w-3.5 h-3.5 rounded-full bg-[#EF4444] ring-2 ring-white"
          />
        )}
      </button>

      {/* MOBILE (< 1024px): Festive Floating Robot Bubble wearing Mini Santa Hat */}
      <button
        type="button"
        onClick={onClick}
        aria-label="Mở khung trò chuyện với Bé Robot AI Robi"
        className="lg:hidden pointer-events-auto robi-float relative w-[62px] h-[62px] rounded-full bg-gradient-to-br from-white via-[#FFFDF7] to-[#FEE2E2] border-2 border-[#B91C1C] shadow-[0_12px_28px_-6px_rgba(153,27,27,0.42)] flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
      >
        <RobiMiniAvatar className="w-12 h-12 -mt-0.5" />
        {hasUnreadHint && (
          <span
            aria-hidden="true"
            className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-[#EF4444] ring-2 ring-white"
          />
        )}
      </button>
    </div>
  );
}
