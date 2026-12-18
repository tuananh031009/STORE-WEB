import React, { useEffect, useRef, useState } from 'react';

interface BurstParticle {
  id: number;
  kind: 'star' | 'heart' | 'spark';
  color: string;
  tx: number;
  ty: number;
  rot: number;
  x: number;
  y: number;
  size: number;
}

const CLICK_MESSAGES = [
  'Hihi nhột quá đi!',
  'Mình đang nhìn theo chuột bạn nè!',
  'Chúc shop bạn mùa này bão đơn nha!',
  'Bấm Dùng thử 0đ bên dưới xem thử nhé!',
  'Xoa đầu nữa đi, thích lắm luôn!',
  'Cần tư vấn cứ nhắn Zalo bên trái nha!',
];

const HOVER_MESSAGES = [
  'Chào bạn! Chạm vào mình đi!',
  'Mình là Thông Nhỏ của Web Store!',
  'Di chuột quanh đây mình nhìn theo nè!',
];

const DESKTOP_POINTER_QUERY = '(min-width: 1024px) and (pointer: fine)';

export const ChristmasTreePet: React.FC = () => {
  const [isDesktopPointer, setIsDesktopPointer] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return false;
    }
    return window.matchMedia(DESKTOP_POINTER_QUERY).matches;
  });

  const [isBlinking, setIsBlinking] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isNear, setIsNear] = useState(false);
  const [isSurprised, setIsSurprised] = useState(false);
  const [isHappy, setIsHappy] = useState(false);
  const [isJumping, setIsJumping] = useState(false);
  const [jumpKey, setJumpKey] = useState(0);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [speechText, setSpeechText] = useState<string | null>(null);
  const [particles, setParticles] = useState<BurstParticle[]>([]);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const bodyTiltRef = useRef<SVGGElement | null>(null);
  const starTiltRef = useRef<SVGGElement | null>(null);
  const leftPupilRef = useRef<SVGGElement | null>(null);
  const rightPupilRef = useRef<SVGGElement | null>(null);
  const clickIndexRef = useRef(0);
  const hoverIndexRef = useRef(0);
  const particleIdRef = useRef(0);
  const happyTimerRef = useRef<number | null>(null);
  const jumpTimerRef = useRef<number | null>(null);
  const speechTimerRef = useRef<number | null>(null);

  // Strictly detect PC / Laptop (wide screen + fine mouse pointer)
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const mq = window.matchMedia(DESKTOP_POINTER_QUERY);
    const update = () => setIsDesktopPointer(mq.matches);
    update();

    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', update);
      return () => mq.removeEventListener('change', update);
    }
    mq.addListener(update);
    return () => mq.removeListener(update);
  }, []);

  // Natural periodic cartoon eye blink (with occasional cute double-blink)
  useEffect(() => {
    if (!isDesktopPointer) return;
    let mainTimeout: number | undefined;
    let openTimeout: number | undefined;
    let secondBlinkTimeout: number | undefined;
    let secondOpenTimeout: number | undefined;
    let cancelled = false;

    const scheduleBlink = () => {
      const waitMs = 2600 + Math.random() * 2600;
      mainTimeout = window.setTimeout(() => {
        if (cancelled) return;
        setIsBlinking(true);
        openTimeout = window.setTimeout(() => {
          if (cancelled) return;
          setIsBlinking(false);

          // 25% chance of an adorable quick double-blink
          if (Math.random() < 0.25) {
            secondBlinkTimeout = window.setTimeout(() => {
              if (cancelled) return;
              setIsBlinking(true);
              secondOpenTimeout = window.setTimeout(() => {
                if (cancelled) return;
                setIsBlinking(false);
                scheduleBlink();
              }, 115);
            }, 130);
          } else {
            scheduleBlink();
          }
        }, 130);
      }, waitMs);
    };

    scheduleBlink();
    return () => {
      cancelled = true;
      if (mainTimeout) window.clearTimeout(mainTimeout);
      if (openTimeout) window.clearTimeout(openTimeout);
      if (secondBlinkTimeout) window.clearTimeout(secondBlinkTimeout);
      if (secondOpenTimeout) window.clearTimeout(secondOpenTimeout);
    };
  }, [isDesktopPointer]);

  // Real-time 60fps smooth spring-damped eye tracking + subtle body sway
  useEffect(() => {
    if (!isDesktopPointer) return;

    const reducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const pointer = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.45, active: false };
    const current = {
      lx: 0,
      ly: 0,
      rx: 0,
      ry: 0,
      tilt: 0,
      starLag: 0,
    };

    let nearState = false;
    let surprisedState = false;
    let rafId = 0;

    const handleMouseMove = (e: MouseEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };

    const handleMouseLeave = () => {
      pointer.active = false;
      if (nearState) {
        nearState = false;
        setIsNear(false);
      }
      if (surprisedState) {
        surprisedState = false;
        setIsSurprised(false);
      }
    };

    const tick = () => {
      const svg = svgRef.current;
      if (svg) {
        const rect = svg.getBoundingClientRect();
        // Map SVG viewBox (260 x 270) eye socket coordinates to screen space
        const scaleX = rect.width / 260;
        const scaleY = rect.height / 270;

        const leftEyeScreenX = rect.left + 109 * scaleX;
        const leftEyeScreenY = rect.top + 135 * scaleY;
        const rightEyeScreenX = rect.left + 151 * scaleX;
        const rightEyeScreenY = rect.top + 135 * scaleY;
        const faceCenterX = rect.left + 130 * scaleX;
        const faceCenterY = rect.top + 139 * scaleY;

        let targetLx = 0;
        let targetLy = 0;
        let targetRx = 0;
        let targetRy = 0;
        let targetTilt = 0;

        if (pointer.active) {
          const maxRx = 5.6;
          const maxRy = 5.0;

          // Left eye vector
          const dlx = pointer.x - leftEyeScreenX;
          const dly = pointer.y - leftEyeScreenY;
          const distL = Math.hypot(dlx, dly);
          const angleL = Math.atan2(dly, dlx);
          const strengthL = Math.min(1, distL / 180);
          targetLx = Math.cos(angleL) * maxRx * strengthL;
          targetLy = Math.sin(angleL) * maxRy * strengthL;

          // Right eye vector
          const drx = pointer.x - rightEyeScreenX;
          const dry = pointer.y - rightEyeScreenY;
          const distR = Math.hypot(drx, dry);
          const angleR = Math.atan2(dry, drx);
          const strengthR = Math.min(1, distR / 180);
          targetRx = Math.cos(angleR) * maxRx * strengthR;
          targetRy = Math.sin(angleR) * maxRy * strengthR;

          // Proximity and body lean toward cursor
          const dfx = pointer.x - faceCenterX;
          const dfy = pointer.y - faceCenterY;
          const distFace = Math.hypot(dfx, dfy);

          if (!reducedMotion) {
            targetTilt = Math.max(-4.8, Math.min(4.8, dfx / 115));
          }

          const nextNear = distFace < 210;
          if (nextNear !== nearState) {
            nearState = nextNear;
            setIsNear(nextNear);
          }

          // Cute tiny "o" surprise when pointer is right on top of its nose/face
          const nextSurprised = distFace < 34;
          if (nextSurprised !== surprisedState) {
            surprisedState = nextSurprised;
            setIsSurprised(nextSurprised);
          }
        }

        const ease = reducedMotion ? 0.35 : 0.16;
        current.lx += (targetLx - current.lx) * ease;
        current.ly += (targetLy - current.ly) * ease;
        current.rx += (targetRx - current.rx) * ease;
        current.ry += (targetRy - current.ry) * ease;
        current.tilt += (targetTilt - current.tilt) * 0.1;
        current.starLag += (current.tilt * 1.45 - current.starLag) * 0.08;

        if (leftPupilRef.current) {
          leftPupilRef.current.setAttribute(
            'transform',
            `translate(${current.lx.toFixed(2)}, ${current.ly.toFixed(2)})`
          );
        }
        if (rightPupilRef.current) {
          rightPupilRef.current.setAttribute(
            'transform',
            `translate(${current.rx.toFixed(2)}, ${current.ry.toFixed(2)})`
          );
        }
        if (bodyTiltRef.current && !reducedMotion) {
          bodyTiltRef.current.setAttribute(
            'transform',
            `rotate(${current.tilt.toFixed(2)} 130 232)`
          );
        }
        if (starTiltRef.current && !reducedMotion) {
          starTiltRef.current.setAttribute(
            'transform',
            `rotate(${current.starLag.toFixed(2)} 130 56)`
          );
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      window.cancelAnimationFrame(rafId);
    };
  }, [isDesktopPointer]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (happyTimerRef.current) window.clearTimeout(happyTimerRef.current);
      if (jumpTimerRef.current) window.clearTimeout(jumpTimerRef.current);
      if (speechTimerRef.current) window.clearTimeout(speechTimerRef.current);
    };
  }, []);

  const spawnBurstParticles = () => {
    const palette = ['#FACC15', '#EF4444', '#FB7185', '#34D399', '#F59E0B', '#FDE047'];
    const kinds: Array<BurstParticle['kind']> = ['star', 'heart', 'spark', 'star', 'spark', 'heart'];
    const baseOffsets = [
      { x: 52, y: 74, tx: -34, ty: -38, rot: -28 },
      { x: 184, y: 70, tx: 36, ty: -42, rot: 26 },
      { x: 118, y: 26, tx: -10, ty: -46, rot: 18 },
      { x: 36, y: 126, tx: -42, ty: -18, rot: -35 },
      { x: 200, y: 122, tx: 42, ty: -22, rot: 32 },
      { x: 146, y: 34, tx: 22, ty: -44, rot: -20 },
    ];

    const created: BurstParticle[] = baseOffsets.map((pos, idx) => ({
      id: ++particleIdRef.current,
      kind: kinds[idx % kinds.length],
      color: palette[idx % palette.length],
      tx: pos.tx + (Math.random() * 12 - 6),
      ty: pos.ty + (Math.random() * 10 - 5),
      rot: pos.rot,
      x: pos.x,
      y: pos.y,
      size: 13 + (idx % 3) * 3,
    }));

    setParticles((prev) => [...prev.slice(-8), ...created]);
    window.setTimeout(() => {
      const ids = new Set(created.map((p) => p.id));
      setParticles((prev) => prev.filter((p) => !ids.has(p.id)));
    }, 820);
  };

  const showBubble = (message: string, durationMs: number) => {
    setSpeechText(message);
    if (speechTimerRef.current) window.clearTimeout(speechTimerRef.current);
    speechTimerRef.current = window.setTimeout(() => {
      setSpeechText(null);
    }, durationMs);
  };

  const handlePetClick = () => {
    setHasInteracted(true);
    setJumpKey((k) => k + 1);
    setIsJumping(true);
    setIsHappy(true);
    spawnBurstParticles();

    const msg = CLICK_MESSAGES[clickIndexRef.current % CLICK_MESSAGES.length];
    clickIndexRef.current += 1;
    showBubble(msg, 3200);

    if (jumpTimerRef.current) window.clearTimeout(jumpTimerRef.current);
    jumpTimerRef.current = window.setTimeout(() => {
      setIsJumping(false);
    }, 660);

    if (happyTimerRef.current) window.clearTimeout(happyTimerRef.current);
    happyTimerRef.current = window.setTimeout(() => {
      setIsHappy(false);
    }, 1050);
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
    if (!isHappy) {
      const msg = HOVER_MESSAGES[hoverIndexRef.current % HOVER_MESSAGES.length];
      hoverIndexRef.current += 1;
      showBubble(msg, 2800);
    }
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
  };

  // Never render on phones, tablets, or touch-only devices
  if (!isDesktopPointer) {
    return null;
  }

  const shouldWave = isHovered || isNear || isHappy;

  return (
    <div
      ref={containerRef}
      className="hidden lg:flex relative items-end justify-center select-none pr-6 mb-1"
      aria-label="Linh vật cây thông Giáng Sinh tương tác"
    >
      {/* Floating Cartoon Speech Bubble (positioned to upper-left so it never clips right edge) */}
      {speechText && (
        <div
          key={speechText}
          className="pet-bubble-in pointer-events-none absolute -top-2 -left-40 z-20 max-w-[205px] rounded-2xl rounded-br-sm bg-white/98 px-3.5 py-2 text-xs font-semibold text-[#153224] border-2 border-[#153224] shadow-[0_10px_24px_-10px_rgba(21,50,36,0.35)] leading-snug"
        >
          <span>{speechText}</span>
          {/* Little comic bubble tail pointing toward the tree */}
          <span
            aria-hidden="true"
            className="absolute -bottom-[7px] right-3 w-3 h-3 bg-white border-r-2 border-b-2 border-[#153224] rotate-45"
          />
        </div>
      )}

      {/* Subtle First-Time Interactive Cue */}
      {!hasInteracted && !speechText && (
        <div className="pointer-events-none absolute -top-1 -left-24 z-10 rounded-full bg-white/90 border border-[#D8CEBF] px-2.5 py-1 text-[11px] font-semibold text-[#14532D] shadow-2xs animate-gentle-bob">
          Chạm vào Thông Nhỏ nhé
        </div>
      )}

      {/* Burst Sparkle / Heart Particles Layer */}
      <div className="pointer-events-none absolute inset-0 overflow-visible z-20" aria-hidden="true">
        {particles.map((p) => (
          <span
            key={p.id}
            className="pet-particle absolute inline-flex items-center justify-center"
            style={
              {
                left: `${p.x}px`,
                top: `${p.y}px`,
                width: `${p.size}px`,
                height: `${p.size}px`,
                '--tx': `${p.tx}px`,
                '--ty': `${p.ty}px`,
                '--rot': `${p.rot}deg`,
              } as React.CSSProperties
            }
          >
            {p.kind === 'star' && (
              <svg viewBox="0 0 24 24" className="w-full h-full" fill={p.color}>
                <path
                  d="M12 2.2l2.7 5.5 6.1.9-4.4 4.3 1 6.1L12 16.1 6.6 19l1-6.1-4.4-4.3 6.1-.9L12 2.2z"
                  stroke="#153224"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
              </svg>
            )}
            {p.kind === 'heart' && (
              <svg viewBox="0 0 24 24" className="w-full h-full" fill={p.color}>
                <path
                  d="M12 20.4s-7.4-4.7-9.2-8.7C1.5 8.8 3.2 5.4 6.5 5.1c2-.2 3.8.9 5.5 2.7 1.7-1.8 3.5-2.9 5.5-2.7 3.3.3 5 3.7 3.7 6.6-1.8 4-9.2 8.7-9.2 8.7z"
                  stroke="#153224"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
              </svg>
            )}
            {p.kind === 'spark' && (
              <svg viewBox="0 0 24 24" className="w-full h-full" fill={p.color}>
                <path
                  d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4L12 2z"
                  stroke="#153224"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
              </svg>
            )}
          </span>
        ))}
      </div>

      {/* Clickable Cartoon Christmas Tree SVG Character */}
      <button
        type="button"
        onClick={handlePetClick}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        title="Chạm để chơi với Thông Nhỏ!"
        aria-label="Chơi với chú cây thông Giáng Sinh Thông Nhỏ"
        className="group relative w-[212px] h-[220px] flex items-end justify-center cursor-pointer bg-transparent border-0 p-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A03E] rounded-3xl"
      >
        <svg
          ref={svgRef}
          viewBox="0 0 260 270"
          className="w-full h-full overflow-visible drop-shadow-[0_10px_14px_rgba(21,50,36,0.12)]"
          role="img"
          aria-hidden="true"
        >
          <defs>
            {/* Cartoon Cel-Shaded Foliage Gradients */}
            <linearGradient id="petPineTop" x1="25%" y1="10%" x2="80%" y2="95%">
              <stop offset="0%" stopColor="#49B675" />
              <stop offset="55%" stopColor="#2B8A56" />
              <stop offset="100%" stopColor="#1D663E" />
            </linearGradient>
            <linearGradient id="petPineMid" x1="20%" y1="10%" x2="85%" y2="95%">
              <stop offset="0%" stopColor="#3DA869" />
              <stop offset="52%" stopColor="#247C4C" />
              <stop offset="100%" stopColor="#175935" />
            </linearGradient>
            <linearGradient id="petPineBot" x1="20%" y1="5%" x2="85%" y2="95%">
              <stop offset="0%" stopColor="#32995E" />
              <stop offset="55%" stopColor="#1F7144" />
              <stop offset="100%" stopColor="#144D2E" />
            </linearGradient>
            <linearGradient id="petStarGold" x1="20%" y1="0%" x2="80%" y2="100%">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="48%" stopColor="#FACC15" />
              <stop offset="100%" stopColor="#EAB308" />
            </linearGradient>
            <linearGradient id="petTrunkWood" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#A9714B" />
              <stop offset="60%" stopColor="#855133" />
              <stop offset="100%" stopColor="#6B3E25" />
            </linearGradient>
            <radialGradient id="petBaubleRed" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#FCA5A5" />
              <stop offset="35%" stopColor="#EF4444" />
              <stop offset="100%" stopColor="#991B1B" />
            </radialGradient>
            <radialGradient id="petBaubleGold" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#FEF9C3" />
              <stop offset="40%" stopColor="#FBBF24" />
              <stop offset="100%" stopColor="#B45309" />
            </radialGradient>
            <radialGradient id="petIrisGlow" cx="50%" cy="78%" r="52%">
              <stop offset="0%" stopColor="#2DD4BF" stopOpacity="0.45" />
              <stop offset="65%" stopColor="#102319" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Soft Ground Contact Shadow */}
          <ellipse
            key={isJumping ? `shadow-${jumpKey}` : 'shadow-idle'}
            cx="130"
            cy="245"
            rx="56"
            ry="11"
            fill="#B7A287"
            opacity="0.34"
            className={isJumping ? 'pet-shadow-jump' : ''}
          />

          {/* Jump / Idle Breathing Wrapper */}
          <g
            key={isJumping ? `body-${jumpKey}` : 'body-idle'}
            className={isJumping ? 'pet-jump' : 'pet-breathe'}
          >
            {/* Dynamic Cursor-Following Lean Group */}
            <g ref={bodyTiltRef}>
              {/* Cute Little Shoes / Stubby Feet */}
              <g>
                <ellipse
                  cx="111"
                  cy="238"
                  rx="13.5"
                  ry="8.5"
                  fill="#6B3E25"
                  stroke="#153224"
                  strokeWidth="3.5"
                />
                <ellipse cx="107" cy="235.5" rx="4.5" ry="2.2" fill="#A9714B" opacity="0.7" />

                <ellipse
                  cx="149"
                  cy="238"
                  rx="13.5"
                  ry="8.5"
                  fill="#6B3E25"
                  stroke="#153224"
                  strokeWidth="3.5"
                />
                <ellipse cx="145" cy="235.5" rx="4.5" ry="2.2" fill="#A9714B" opacity="0.7" />
              </g>

              {/* Rounded Cartoon Wooden Trunk */}
              <path
                d="M114 205 L146 205 L149 234 C149 239 144 241 130 241 C116 241 111 239 111 234 Z"
                fill="url(#petTrunkWood)"
                stroke="#153224"
                strokeWidth="3.6"
                strokeLinejoin="round"
              />
              {/* Bark cartoon highlight */}
              <path
                d="M121 214 L120 229"
                stroke="#C8936C"
                strokeWidth="3"
                strokeLinecap="round"
                opacity="0.7"
              />

              {/* Tiny Expressive Twig Arms (Left & Right) */}
              <g className={shouldWave ? 'pet-arm-left-wave' : 'transition-transform duration-300'}>
                <path
                  d="M78 168 C60 163 48 153 43 141"
                  fill="none"
                  stroke="#153224"
                  strokeWidth="8.5"
                  strokeLinecap="round"
                />
                <path
                  d="M78 168 C60 163 48 153 43 141"
                  fill="none"
                  stroke="#855133"
                  strokeWidth="4.2"
                  strokeLinecap="round"
                />
                {/* Cute Cozy Red Mitten on Left Hand */}
                <circle
                  cx="42"
                  cy="139"
                  r="7.5"
                  fill="#DC2626"
                  stroke="#153224"
                  strokeWidth="3"
                />
                <circle cx="48.5" cy="140.5" r="3.2" fill="#DC2626" stroke="#153224" strokeWidth="2.4" />
                <circle cx="39.5" cy="136.5" r="2" fill="#FCA5A5" />
              </g>

              <g className={shouldWave ? 'pet-arm-right-wave' : 'transition-transform duration-300'}>
                <path
                  d="M182 168 C200 163 212 153 217 141"
                  fill="none"
                  stroke="#153224"
                  strokeWidth="8.5"
                  strokeLinecap="round"
                />
                <path
                  d="M182 168 C200 163 212 153 217 141"
                  fill="none"
                  stroke="#855133"
                  strokeWidth="4.2"
                  strokeLinecap="round"
                />
                {/* Cute Cozy Red Mitten on Right Hand */}
                <circle
                  cx="218"
                  cy="139"
                  r="7.5"
                  fill="#DC2626"
                  stroke="#153224"
                  strokeWidth="3"
                />
                <circle cx="211.5" cy="140.5" r="3.2" fill="#DC2626" stroke="#153224" strokeWidth="2.4" />
                <circle cx="220.5" cy="136.5" r="2" fill="#FCA5A5" />
              </g>

              {/* TIER 3 — Plump Bottom Pine Bough */}
              <path
                d="M130 132
                   C168 132 197 166 211 196
                   C215 204 209 211 198 209
                   C187 207 183 214 170 214
                   C156 214 150 207 130 215
                   C110 207 104 214 90 214
                   C77 214 73 207 62 209
                   C51 211 45 204 49 196
                   C63 166 92 132 130 132 Z"
                fill="url(#petPineBot)"
                stroke="#153224"
                strokeWidth="3.8"
                strokeLinejoin="round"
              />
              {/* Bottom Bough Left Rim Highlight */}
              <path
                d="M65 190 C74 172 86 158 98 150"
                fill="none"
                stroke="#6EE7B7"
                strokeWidth="3.2"
                strokeLinecap="round"
                opacity="0.45"
              />

              {/* Draped Golden Garland Ribbon on Bottom Tier */}
              <path
                d="M66 194 Q98 209 130 197 Q162 209 194 194"
                fill="none"
                stroke="#FDE047"
                strokeWidth="4.2"
                strokeLinecap="round"
                strokeDasharray="1 9"
              />

              {/* Bottom Tier Glossy Ornaments */}
              <g>
                <circle cx="78" cy="192" r="9" fill="url(#petBaubleRed)" stroke="#153224" strokeWidth="2.8" />
                <circle cx="75.2" cy="189.2" r="2.6" fill="#FFFFFF" opacity="0.85" />

                <circle cx="130" cy="198" r="8.5" fill="url(#petBaubleGold)" stroke="#153224" strokeWidth="2.8" />
                <circle cx="127.5" cy="195.5" r="2.4" fill="#FFFFFF" opacity="0.9" />

                <circle cx="182" cy="192" r="9" fill="url(#petBaubleRed)" stroke="#153224" strokeWidth="2.8" />
                <circle cx="179.2" cy="189.2" r="2.6" fill="#FFFFFF" opacity="0.85" />
              </g>

              {/* TIER 2 — Plump Middle Pine Bough (Main Face Area) */}
              <path
                d="M130 92
                   C164 92 187 124 198 154
                   C201 162 195 169 184 167
                   C173 165 167 173 153 172
                   C141 171 138 167 130 173
                   C122 167 119 171 107 172
                   C93 173 87 165 76 167
                   C65 169 59 162 62 154
                   C73 124 96 92 130 92 Z"
                fill="url(#petPineMid)"
                stroke="#153224"
                strokeWidth="3.8"
                strokeLinejoin="round"
              />
              {/* Soft Creamy Snow Accents on Middle Shoulders */}
              <path
                d="M72 146 C77 135 84 126 91 120"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="4.2"
                strokeLinecap="round"
                opacity="0.6"
              />
              <path
                d="M188 146 C183 135 176 126 169 120"
                fill="none"
                stroke="#6EE7B7"
                strokeWidth="3"
                strokeLinecap="round"
                opacity="0.3"
              />

              {/* TIER 1 — Cute Rounded Crown Pine Bough */}
              <path
                d="M130 51
                   C153 60 171 86 180 109
                   C183 116 177 122 168 119
                   C158 116 151 124 139 122
                   C134 121 133 119 130 123
                   C127 119 126 121 121 122
                   C109 124 102 116 92 119
                   C83 122 77 116 80 109
                   C89 86 107 60 130 51 Z"
                fill="url(#petPineTop)"
                stroke="#153224"
                strokeWidth="3.8"
                strokeLinejoin="round"
              />
              {/* Snowy Cap on Top Crown */}
              <path
                d="M130 53 C120 60 110 72 103 83 C111 85 117 80 124 84 C131 87 136 80 144 83 C150 85 154 82 157 80 C150 70 140 59 130 53 Z"
                fill="#FFFFFF"
                opacity="0.92"
              />
              {/* Top Tier Mini Gold Ornament */}
              <circle cx="155" cy="100" r="6" fill="url(#petBaubleGold)" stroke="#153224" strokeWidth="2.4" />
              <circle cx="153.2" cy="98.3" r="1.8" fill="#FFFFFF" opacity="0.9" />
              <circle cx="104" cy="102" r="5.5" fill="url(#petBaubleRed)" stroke="#153224" strokeWidth="2.4" />
              <circle cx="102.4" cy="100.4" r="1.7" fill="#FFFFFF" opacity="0.88" />

              {/* Golden 5-Point Cartoon Star Topper (with slight springy sway lag) */}
              <g ref={starTiltRef}>
                <g className="pet-star-glow">
                  <path
                    d="M130 12
                       L136.6 25.4
                       L151.4 27.6
                       L140.7 38
                       L143.2 52.8
                       L130 45.8
                       L116.8 52.8
                       L119.3 38
                       L108.6 27.6
                       L123.4 25.4 Z"
                    fill="url(#petStarGold)"
                    stroke="#153224"
                    strokeWidth="3.3"
                    strokeLinejoin="round"
                  />
                  {/* Star glossy highlight */}
                  <circle cx="127" cy="30" r="3.4" fill="#FFFFFF" opacity="0.88" />
                </g>
              </g>

              {/* ================= EXPRESSIVE CARTOON FACE ================= */}
              <g>
                {/* Rosy Blush Cheeks */}
                <ellipse
                  cx="87"
                  cy="151"
                  rx="11"
                  ry="6.5"
                  fill="#FB7185"
                  opacity={isHappy || isHovered || isNear ? 0.68 : 0.48}
                  className="transition-opacity duration-200"
                />
                <ellipse
                  cx="173"
                  cy="151"
                  rx="11"
                  ry="6.5"
                  fill="#FB7185"
                  opacity={isHappy || isHovered || isNear ? 0.68 : 0.48}
                  className="transition-opacity duration-200"
                />
                {/* Cute Blush Specular Lines */}
                <path d="M84 149.5 L86.5 147.5 M88.5 151.5 L91 149.5" stroke="#FFE4E6" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
                <path d="M169.5 149.5 L172 147.5 M174 151.5 L176.5 149.5" stroke="#FFE4E6" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />

                {/* EYES: Happy Curved Arches (^ ^) OR Blinking (- -) OR Live Cursor-Tracking Glossy Eyes */}
                {isHappy ? (
                  <g fill="none" stroke="#153224" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M97 137 Q109 123 121 137" />
                    <path d="M139 137 Q151 123 163 137" />
                  </g>
                ) : isBlinking ? (
                  <g fill="none" stroke="#153224" strokeWidth="4" strokeLinecap="round">
                    <path d="M97 136 Q109 141 121 136" />
                    <path d="M139 136 Q151 141 163 136" />
                  </g>
                ) : (
                  <g>
                    {/* Left Eye Socket */}
                    <ellipse
                      cx="109"
                      cy="135"
                      rx="14.2"
                      ry="15.2"
                      fill="#FFFFFF"
                      stroke="#153224"
                      strokeWidth="3.4"
                    />
                    {/* Left Moving Pupil + Catchlights */}
                    <g ref={leftPupilRef}>
                      <circle cx="109" cy="135" r="8.2" fill="#102319" />
                      <circle cx="109" cy="135" r="7.2" fill="url(#petIrisGlow)" />
                      <circle cx="105.8" cy="131.6" r="3.1" fill="#FFFFFF" />
                      <circle cx="112.4" cy="138.2" r="1.4" fill="#FFFFFF" opacity="0.9" />
                    </g>

                    {/* Right Eye Socket */}
                    <ellipse
                      cx="151"
                      cy="135"
                      rx="14.2"
                      ry="15.2"
                      fill="#FFFFFF"
                      stroke="#153224"
                      strokeWidth="3.4"
                    />
                    {/* Right Moving Pupil + Catchlights */}
                    <g ref={rightPupilRef}>
                      <circle cx="151" cy="135" r="8.2" fill="#102319" />
                      <circle cx="151" cy="135" r="7.2" fill="url(#petIrisGlow)" />
                      <circle cx="147.8" cy="131.6" r="3.1" fill="#FFFFFF" />
                      <circle cx="154.4" cy="138.2" r="1.4" fill="#FFFFFF" opacity="0.9" />
                    </g>
                  </g>
                )}

                {/* EXPRESSIVE CARTOON MOUTH */}
                {isHappy ? (
                  <g>
                    {/* Joyful Open Laughing Mouth */}
                    <path
                      d="M120 151 Q130 151 140 151 C140 163 120 163 120 151 Z"
                      fill="#991B1B"
                      stroke="#153224"
                      strokeWidth="3"
                      strokeLinejoin="round"
                    />
                    {/* Cute pink tongue */}
                    <path d="M125 158 Q130 155 135 158 Q130 161 125 158 Z" fill="#FB7185" />
                  </g>
                ) : isSurprised ? (
                  /* Surprised Tiny "o" Mouth when cursor hovers right on nose */
                  <ellipse
                    cx="130"
                    cy="154.5"
                    rx="4.6"
                    ry="5.4"
                    fill="#991B1B"
                    stroke="#153224"
                    strokeWidth="2.8"
                  />
                ) : isHovered || isNear ? (
                  /* Extra Cheerful Wide Smile when cursor is near */
                  <path
                    d="M120 151 Q130 162 140 151"
                    fill="none"
                    stroke="#153224"
                    strokeWidth="3.4"
                    strokeLinecap="round"
                  />
                ) : (
                  /* Sweet Cozy Default Smile */
                  <path
                    d="M123 152 Q130 159 137 152"
                    fill="none"
                    stroke="#153224"
                    strokeWidth="3.3"
                    strokeLinecap="round"
                  />
                )}
              </g>
            </g>
          </g>
        </svg>
      </button>
    </div>
  );
};
