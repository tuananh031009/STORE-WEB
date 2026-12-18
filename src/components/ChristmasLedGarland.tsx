/**
 * Clean, refined Holiday LED Fairy Lights garland designed for the User Profile banner.
 * Lightweight SVG with soft warm breathing glows — neat, festive, and zero clutter.
 */
interface ChristmasLedGarlandProps {
  enabled?: boolean;
  className?: string;
}

const LED_BULBS: Array<{
  x: number;
  y: number;
  color: string;
  glow: string;
  delay: string;
  duration: string;
}> = [
  { x: 48, y: 18, color: '#FDE68A', glow: 'rgba(253, 230, 138, 0.72)', delay: '0s', duration: '3.4s' },
  { x: 132, y: 24, color: '#F87171', glow: 'rgba(248, 113, 113, 0.68)', delay: '0.5s', duration: '3.8s' },
  { x: 218, y: 17, color: '#34D399', glow: 'rgba(52, 211, 153, 0.65)', delay: '1.1s', duration: '3.6s' },
  { x: 304, y: 24, color: '#FFFBEB', glow: 'rgba(255, 251, 235, 0.75)', delay: '0.3s', duration: '4.1s' },
  { x: 392, y: 18, color: '#FDE68A', glow: 'rgba(253, 230, 138, 0.72)', delay: '1.5s', duration: '3.5s' },
  { x: 480, y: 25, color: '#F87171', glow: 'rgba(248, 113, 113, 0.68)', delay: '0.8s', duration: '3.9s' },
  { x: 568, y: 18, color: '#34D399', glow: 'rgba(52, 211, 153, 0.65)', delay: '1.8s', duration: '3.7s' },
  { x: 656, y: 24, color: '#FDE68A', glow: 'rgba(253, 230, 138, 0.72)', delay: '0.4s', duration: '4.0s' },
  { x: 744, y: 17, color: '#FFFBEB', glow: 'rgba(255, 251, 235, 0.75)', delay: '1.3s', duration: '3.4s' },
  { x: 832, y: 24, color: '#F87171', glow: 'rgba(248, 113, 113, 0.68)', delay: '0.9s', duration: '3.8s' },
  { x: 920, y: 18, color: '#34D399', glow: 'rgba(52, 211, 153, 0.65)', delay: '1.6s', duration: '3.5s' },
  { x: 1008, y: 24, color: '#FDE68A', glow: 'rgba(253, 230, 138, 0.72)', delay: '0.2s', duration: '4.2s' },
  { x: 1096, y: 18, color: '#FFFBEB', glow: 'rgba(255, 251, 235, 0.75)', delay: '1.0s', duration: '3.6s' },
  { x: 1152, y: 21, color: '#F87171', glow: 'rgba(248, 113, 113, 0.68)', delay: '0.6s', duration: '3.9s' },
];

export function ChristmasLedGarland({
  enabled = true,
  className = '',
}: ChristmasLedGarlandProps) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none w-full overflow-hidden ${className}`}
    >
      <svg
        viewBox="0 0 1200 46"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-9 sm:h-11 block"
        preserveAspectRatio="none"
      >
        <defs>
          <filter id="ledSoftHalo" x="-80%" y="-80%" width="260%" height="260%">
            <feGaussianBlur stdDeviation="4.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Graceful scalloped dark-pine cord */}
        <path
          d="M 0 4 Q 100 28 200 10 Q 300 28 400 10 Q 500 28 600 10 Q 700 28 800 10 Q 900 28 1000 10 Q 1100 28 1200 6"
          stroke="rgba(253, 230, 138, 0.28)"
          strokeWidth="1.6"
          strokeLinecap="round"
        />

        {/* Neat mini LED bulbs along the cord */}
        {LED_BULBS.map((bulb, index) => (
          <g key={index}>
            {/* Tiny metallic socket */}
            <rect
              x={bulb.x - 2}
              y={bulb.y - 6}
              width="4"
              height="4.5"
              rx="1"
              fill="#334155"
              stroke="rgba(253,230,138,0.35)"
              strokeWidth="0.5"
            />

            {/* Soft radial halo when LEDs are on */}
            {enabled && (
              <circle
                cx={bulb.x}
                cy={bulb.y + 3.5}
                r="10"
                fill={bulb.glow}
                opacity="0.34"
                className="profile-led-halo"
                style={{
                  animationDelay: bulb.delay,
                  animationDuration: bulb.duration,
                }}
              />
            )}

            {/* Teardrop mini LED bulb */}
            <ellipse
              cx={bulb.x}
              cy={bulb.y + 3.5}
              rx="3.3"
              ry="4.8"
              fill={enabled ? bulb.color : 'rgba(226, 232, 240, 0.25)'}
              filter={enabled ? 'url(#ledSoftHalo)' : undefined}
              className={enabled ? 'profile-led-bulb' : ''}
              style={
                enabled
                  ? {
                      animationDelay: bulb.delay,
                      animationDuration: bulb.duration,
                    }
                  : undefined
              }
            />

            {/* Specular inner highlight */}
            {enabled && (
              <circle
                cx={bulb.x - 1}
                cy={bulb.y + 2}
                r="1.1"
                fill="#FFFFFF"
                opacity="0.85"
              />
            )}
          </g>
        ))}
      </svg>
    </div>
  );
}
