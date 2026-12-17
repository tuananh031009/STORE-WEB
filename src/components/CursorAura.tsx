import { useEffect, useRef } from 'react';

interface CursorAuraProps {
  snowEnabled?: boolean;
}

interface Snowflake {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  opacity: number;
  swayPhase: number;
  swaySpeed: number;
  rotation: number;
  rotSpeed: number;
  isCrystal: boolean;
  tint: 'snow' | 'gold' | 'ice';
}

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
  rotation: number;
  rotSpeed: number;
  shape: 'star' | 'dot';
}

interface ClickRipple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
}

const SPARK_COLORS = ['#D4A03E', '#E8C46A', '#B91C1C', '#166534', '#F8FAFC'];

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  outerRadius: number,
  rotation: number,
) {
  const innerRadius = outerRadius * 0.34;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const r = i % 2 === 0 ? outerRadius : innerRadius;
    const angle = (i * Math.PI) / 4;
    const px = Math.cos(angle) * r;
    const py = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawSnowCrystal(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  rotation: number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.beginPath();
  for (let i = 0; i < 6; i += 1) {
    const angle = (i * Math.PI) / 3;
    const ex = Math.cos(angle) * radius;
    const ey = Math.sin(angle) * radius;
    ctx.moveTo(0, 0);
    ctx.lineTo(ex, ey);
    const branchLen = radius * 0.38;
    const bx = ex * 0.62;
    const by = ey * 0.62;
    ctx.moveTo(bx, by);
    ctx.lineTo(
      bx + Math.cos(angle + 0.55) * branchLen,
      by + Math.sin(angle + 0.55) * branchLen,
    );
    ctx.moveTo(bx, by);
    ctx.lineTo(
      bx + Math.cos(angle - 0.55) * branchLen,
      by + Math.sin(angle - 0.55) * branchLen,
    );
  }
  ctx.stroke();
  ctx.restore();
}

/**
 * Interactive Luxury Christmas Atmosphere Engine:
 * 1. Physics-driven snowfall that swirls and parts around the mouse cursor (60fps Canvas).
 * 2. Delicate champagne-gold starlight cursor trail & festive click burst ripples.
 * 3. Spring-interpolated hover-aware golden cursor halo ring on desktop.
 * 4. Warm holiday pine/crimson/gold parallax washes responding to scroll & pointer depth.
 */
export function CursorAura({ snowEnabled = true }: CursorAuraProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const glowRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const orbCrimsonRef = useRef<HTMLDivElement | null>(null);
  const orbGoldRef = useRef<HTMLDivElement | null>(null);
  const orbPineRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const hasFinePointer = window.matchMedia('(pointer: fine)').matches;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resizeCanvas = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (canvas && ctx) {
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    };

    resizeCanvas();

    const flakeCount = snowEnabled ? (width < 768 ? 26 : 62) : 0;
    const snowflakes: Snowflake[] = Array.from({ length: flakeCount }, (_, idx) => {
      const isForeground = idx % 5 === 0;
      const tintPool: Array<Snowflake['tint']> = ['snow', 'snow', 'ice', 'gold'];
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.35,
        vy: isForeground ? 0.72 + Math.random() * 0.6 : 0.32 + Math.random() * 0.55,
        radius: isForeground ? 4.2 + Math.random() * 2.8 : 1.5 + Math.random() * 2.4,
        opacity: isForeground ? 0.52 + Math.random() * 0.25 : 0.34 + Math.random() * 0.32,
        swayPhase: Math.random() * Math.PI * 2,
        swaySpeed: 0.008 + Math.random() * 0.015,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.016,
        isCrystal: isForeground,
        tint: tintPool[idx % tintPool.length],
      };
    });

    const sparks: SparkParticle[] = [];
    const ripples: ClickRipple[] = [];

    let targetX = width * 0.5;
    let targetY = height * 0.35;
    let prevPointerX = targetX;
    let prevPointerY = targetY;
    let pointerVelX = 0;
    let pointerVelY = 0;
    let currentX = targetX;
    let currentY = targetY;
    let ringX = targetX;
    let ringY = targetY;
    let ringScale = 1;
    let targetRingScale = 1;
    let currentScroll = window.scrollY;
    let pointerActive = false;
    let isInteractiveHover = false;
    let lastSparkTime = 0;
    let rafId = 0;

    const spawnTrailSpark = (x: number, y: number, vxBias: number, vyBias: number) => {
      if (sparks.length > 52) return;
      sparks.push({
        x: x + (Math.random() - 0.5) * 8,
        y: y + (Math.random() - 0.5) * 8,
        vx: vxBias * 0.08 + (Math.random() - 0.5) * 0.75,
        vy: vyBias * 0.06 + 0.35 + Math.random() * 0.65,
        size: 3 + Math.random() * 3.4,
        life: 0,
        maxLife: 24 + Math.random() * 18,
        color: SPARK_COLORS[Math.floor(Math.random() * 3)],
        rotation: Math.random() * Math.PI,
        rotSpeed: (Math.random() - 0.5) * 0.12,
        shape: Math.random() > 0.35 ? 'star' : 'dot',
      });
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!hasFinePointer) return;
      const dx = e.clientX - prevPointerX;
      const dy = e.clientY - prevPointerY;
      pointerVelX = Math.max(-28, Math.min(28, dx));
      pointerVelY = Math.max(-28, Math.min(28, dy));
      prevPointerX = e.clientX;
      prevPointerY = e.clientY;

      targetX = e.clientX;
      targetY = e.clientY;

      const targetEl = e.target as HTMLElement | null;
      const interactiveEl = targetEl?.closest(
        'a, button, [role="button"], [role="tab"], input, select, textarea, summary',
      );
      isInteractiveHover = Boolean(interactiveEl);
      targetRingScale = isInteractiveHover ? 1.55 : 1;

      if (!pointerActive) {
        pointerActive = true;
        ringX = targetX;
        ringY = targetY;
        if (glowRef.current) glowRef.current.style.opacity = '1';
        if (ringRef.current) ringRef.current.style.opacity = '1';
      }

      const now = performance.now();
      const speed = Math.hypot(dx, dy);
      if (speed > 3 && now - lastSparkTime > 26) {
        lastSparkTime = now;
        spawnTrailSpark(e.clientX, e.clientY, dx, dy);
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      targetRingScale = 0.82;
      ripples.push({
        x: e.clientX,
        y: e.clientY,
        radius: 6,
        maxRadius: 52,
        alpha: 0.42,
      });

      const burstCount = hasFinePointer ? 10 : 6;
      for (let i = 0; i < burstCount; i += 1) {
        const angle = (Math.PI * 2 * i) / burstCount + (Math.random() - 0.5) * 0.35;
        const speed = 1.4 + Math.random() * 2.1;
        sparks.push({
          x: e.clientX,
          y: e.clientY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.4,
          size: 3.4 + Math.random() * 3.4,
          life: 0,
          maxLife: 28 + Math.random() * 18,
          color: SPARK_COLORS[i % SPARK_COLORS.length],
          rotation: Math.random() * Math.PI,
          rotSpeed: (Math.random() - 0.5) * 0.16,
          shape: i % 2 === 0 ? 'star' : 'dot',
        });
      }
    };

    const handlePointerUp = () => {
      targetRingScale = isInteractiveHover ? 1.55 : 1;
    };

    const handlePointerLeave = () => {
      pointerActive = false;
      if (glowRef.current) glowRef.current.style.opacity = '0';
      if (ringRef.current) ringRef.current.style.opacity = '0';
    };

    const tick = () => {
      currentX += (targetX - currentX) * 0.09;
      currentY += (targetY - currentY) * 0.09;
      ringX += (targetX - ringX) * 0.2;
      ringY += (targetY - ringY) * 0.2;
      ringScale += (targetRingScale - ringScale) * 0.18;
      pointerVelX *= 0.88;
      pointerVelY *= 0.88;
      currentScroll += (window.scrollY - currentScroll) * 0.08;

      const maxScroll = Math.max(1, document.documentElement.scrollHeight - height);
      const scrollRatio = Math.min(1, currentScroll / maxScroll);

      if (hasFinePointer && glowRef.current) {
        glowRef.current.style.transform = `translate3d(${currentX - 270}px, ${currentY - 270}px, 0)`;
      }

      if (hasFinePointer && ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX - 18}px, ${ringY - 18}px, 0) scale(${ringScale.toFixed(3)})`;
        ringRef.current.style.borderColor = isInteractiveHover
          ? 'rgba(185, 28, 28, 0.58)'
          : 'rgba(202, 148, 56, 0.55)';
        ringRef.current.style.backgroundColor = isInteractiveHover
          ? 'rgba(185, 28, 28, 0.06)'
          : 'rgba(212, 160, 62, 0.04)';
      }

      const normX = (currentX / Math.max(1, width) - 0.5) * 2;
      const normY = (currentY / Math.max(1, height) - 0.5) * 2;

      if (orbCrimsonRef.current) {
        const yDrift = scrollRatio * 130 + normY * -26;
        const xDrift = scrollRatio * 70 + normX * -28;
        orbCrimsonRef.current.style.transform = `translate3d(${xDrift}px, ${yDrift}px, 0)`;
      }

      if (orbGoldRef.current) {
        const yDrift = scrollRatio * -105 + normY * 24;
        const xDrift = scrollRatio * -80 + normX * 26;
        orbGoldRef.current.style.transform = `translate3d(${xDrift}px, ${yDrift}px, 0)`;
      }

      if (orbPineRef.current) {
        const yDrift = scrollRatio * -150 + normY * 18;
        const xDrift = Math.sin(scrollRatio * Math.PI) * 85 + normX * -20;
        orbPineRef.current.style.transform = `translate3d(${xDrift}px, ${yDrift}px, 0)`;
      }

      // Render interactive snowfall, golden starlight trail & click ripples
      if (ctx) {
        ctx.clearRect(0, 0, width, height);

        // 1. Snowflakes with real mouse repulsion + gentle swirl wind
        const repelRadius = 148;
        for (let i = 0; i < snowflakes.length; i += 1) {
          const flake = snowflakes[i];
          flake.swayPhase += flake.swaySpeed;
          flake.rotation += flake.rotSpeed;

          let windX = Math.sin(flake.swayPhase) * 0.35;

          if (pointerActive && hasFinePointer) {
            const dx = flake.x - targetX;
            const dy = flake.y - targetY;
            const distSq = dx * dx + dy * dy;
            if (distSq > 1 && distSq < repelRadius * repelRadius) {
              const dist = Math.sqrt(distSq);
              const force = (1 - dist / repelRadius) * 0.9;
              flake.vx += (dx / dist) * force * 0.65 + pointerVelX * force * 0.035;
              flake.vy += (dy / dist) * force * 0.45 + pointerVelY * force * 0.025;
            }
          }

          flake.vx *= 0.96;
          flake.vy += (0.55 - flake.vy) * 0.015;
          if (flake.vy < 0.25) flake.vy = 0.25;

          flake.x += flake.vx + windX;
          flake.y += flake.vy;

          if (flake.y > height + 16) {
            flake.y = -14;
            flake.x = Math.random() * width;
            flake.vx = (Math.random() - 0.5) * 0.35;
          }
          if (flake.x > width + 18) flake.x = -14;
          if (flake.x < -18) flake.x = width + 14;

          if (flake.isCrystal) {
            ctx.strokeStyle =
              flake.tint === 'gold'
                ? `rgba(198, 146, 52, ${flake.opacity * 0.85})`
                : `rgba(148, 163, 184, ${flake.opacity * 0.85})`;
            ctx.lineWidth = 1.05;
            drawSnowCrystal(ctx, flake.x, flake.y, flake.radius, flake.rotation);
          } else {
            ctx.beginPath();
            ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
            if (flake.tint === 'gold') {
              ctx.fillStyle = `rgba(212, 160, 62, ${flake.opacity * 0.72})`;
            } else if (flake.tint === 'ice') {
              ctx.fillStyle = `rgba(186, 206, 224, ${flake.opacity * 0.9})`;
            } else {
              ctx.fillStyle = `rgba(255, 255, 255, ${flake.opacity})`;
            }
            ctx.fill();
            // Crisp hairline outline so white snow reads beautifully on ivory background
            if (flake.tint === 'snow') {
              ctx.strokeStyle = `rgba(148, 163, 184, ${flake.opacity * 0.35})`;
              ctx.lineWidth = 0.6;
              ctx.stroke();
            }
          }
        }

        // 2. Click celebration ripples
        for (let i = ripples.length - 1; i >= 0; i -= 1) {
          const r = ripples[i];
          r.radius += (r.maxRadius - r.radius) * 0.14;
          r.alpha *= 0.89;
          if (r.alpha < 0.015) {
            ripples.splice(i, 1);
            continue;
          }
          ctx.beginPath();
          ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(202, 148, 56, ${r.alpha})`;
          ctx.lineWidth = 1.3;
          ctx.stroke();
        }

        // 3. Champagne-gold starlight cursor trail & click burst sparks
        for (let i = sparks.length - 1; i >= 0; i -= 1) {
          const s = sparks[i];
          s.life += 1;
          if (s.life >= s.maxLife) {
            sparks.splice(i, 1);
            continue;
          }
          s.x += s.vx;
          s.y += s.vy;
          s.vx *= 0.97;
          s.vy += 0.025;
          s.rotation += s.rotSpeed;

          const progress = s.life / s.maxLife;
          const alpha = (1 - progress) * 0.82;
          ctx.globalAlpha = alpha;
          ctx.fillStyle = s.color;

          if (s.shape === 'star') {
            drawFourPointStar(ctx, s.x, s.y, s.size * (1 - progress * 0.35), s.rotation);
          } else {
            ctx.beginPath();
            ctx.arc(s.x, s.y, Math.max(0.8, s.size * 0.38 * (1 - progress * 0.4)), 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.globalAlpha = 1;
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('resize', resizeCanvas, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointerup', handlePointerUp, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      document.removeEventListener('mouseleave', handlePointerLeave);
      window.cancelAnimationFrame(rafId);
    };
  }, [snowEnabled]);

  return (
    <>
      {/* Background Parallax Holiday Washes */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
      >
        <div className="absolute inset-0 bg-[radial-gradient(rgba(15,41,30,0.055)_1px,transparent_1px)] [background-size:30px_30px] opacity-55 [mask-image:radial-gradient(ellipse_at_center,black_45%,transparent_100%)]" />

        {/* Velvet Cranberry / Warm Holiday Glow */}
        <div
          ref={orbCrimsonRef}
          className="absolute -top-32 -left-24 w-[440px] h-[440px] sm:w-[620px] sm:h-[620px] rounded-full blur-[100px] opacity-60 will-change-transform"
          style={{
            background:
              'radial-gradient(circle at 40% 40%, rgba(185,28,28,0.18), rgba(212,160,62,0.14) 50%, transparent 100%)',
          }}
        />

        {/* Brushed Champagne Gold Glow */}
        <div
          ref={orbGoldRef}
          className="absolute top-[14%] -right-28 w-[420px] h-[420px] sm:w-[600px] sm:h-[600px] rounded-full blur-[105px] opacity-65 will-change-transform"
          style={{
            background:
              'radial-gradient(circle at 50% 45%, rgba(212,160,62,0.24), rgba(185,28,28,0.11) 52%, transparent 100%)',
          }}
        />

        {/* Deep Nordic Pine Frost Scroll Wash */}
        <div
          ref={orbPineRef}
          className="animate-gemini-float absolute -bottom-24 left-[18%] w-[380px] h-[380px] sm:w-[560px] sm:h-[560px] rounded-full blur-[105px] opacity-55 will-change-transform"
          style={{
            background:
              'radial-gradient(circle at 50% 50%, rgba(20,83,45,0.18), rgba(212,160,62,0.14) 54%, transparent 100%)',
          }}
        />

        {/* Interactive Warm Fireplace / Champagne Cursor Spotlight */}
        <div
          ref={glowRef}
          className="hidden md:block fixed top-0 left-0 w-[540px] h-[540px] rounded-full blur-[88px] opacity-0 transition-opacity duration-300 will-change-transform"
          style={{
            background:
              'radial-gradient(circle, rgba(212,160,62,0.22) 0%, rgba(185,28,28,0.12) 40%, rgba(20,83,45,0.08) 72%, transparent 100%)',
          }}
        />
      </div>

      {/* Foreground Interactive Snowfall & Starlight Canvas (pointer-events-none so clicks pass through cleanly) */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-30 select-none"
      />

      {/* Sleek Hover-Aware Champagne-Gold Cursor Halo Ring (Desktop Fine Pointer) */}
      <div
        ref={ringRef}
        aria-hidden="true"
        className="hidden md:block pointer-events-none fixed top-0 left-0 z-50 w-9 h-9 rounded-full border border-[#CA9438]/55 opacity-0 transition-[opacity,border-color,background-color] duration-200 will-change-transform"
      />
    </>
  );
}
