export type PushpinVariant = 'crimson' | 'brass';

export interface PushpinProps {
  variant?: PushpinVariant;
  className?: string;
  size?: 'sm' | 'md';
}

/**
 * Physical pushpin marker with metallic head highlight and directional cast shadow.
 */
export function Pushpin({
  variant = 'crimson',
  className = '',
  size = 'md',
}: PushpinProps) {
  const dimension = size === 'sm' ? 16 : 20;
  const isCrimson = variant === 'crimson';

  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none inline-flex items-center justify-center ${className}`}
      style={{ width: dimension, height: dimension }}
    >
      <svg
        width={dimension}
        height={dimension}
        viewBox="0 0 24 24"
        fill="none"
        className="overflow-visible"
      >
        {/* Soft angled pin shadow onto paper/cork */}
        <ellipse
          cx="14.5"
          cy="15.5"
          rx="6.2"
          ry="4.2"
          fill="rgba(8, 4, 2, 0.56)"
          transform="rotate(14 14.5 15.5)"
        />
        {/* Outer collar rim */}
        <circle
          cx="11.5"
          cy="11.5"
          r="7.5"
          fill={isCrimson ? '#610C13' : '#6A5122'}
        />
        {/* Pin dome */}
        <circle
          cx="11.5"
          cy="10.8"
          r="6.2"
          fill={isCrimson ? '#B41E2A' : '#B89248'}
        />
        {/* Subtle inner bevel ring */}
        <circle
          cx="11.5"
          cy="10.8"
          r="4.2"
          fill={isCrimson ? '#8F1520' : '#967434'}
          fillOpacity="0.65"
        />
        {/* Top specular highlight */}
        <ellipse
          cx="9.4"
          cy="8.6"
          rx="2.3"
          ry="1.5"
          fill="rgba(255, 240, 232, 0.52)"
          transform="rotate(-24 9.4 8.6)"
        />
      </svg>
    </span>
  );
}
