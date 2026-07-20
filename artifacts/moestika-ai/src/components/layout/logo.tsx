import { cn } from '@/lib/utils';

interface LogoProps {
  size?: number;
  floating?: boolean;
  glow?: boolean;
  className?: string;
}

export function Logo({ size = 40, floating = false, glow = true, className }: LogoProps) {
  return (
    <div
      className={cn('relative', floating && 'animate-float-logo', className)}
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        className={glow ? 'drop-shadow-[0_0_18px_rgba(34,211,238,0.55)]' : ''}
      >
        <defs>
          <linearGradient id="moestikaLogoGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#00D4FF" />
            <stop offset="35%" stopColor="#4F46E5" />
            <stop offset="68%" stopColor="#8B5CF6" />
            <stop offset="100%" stopColor="#EC4899" />
          </linearGradient>
          <filter id="moestikaInnerGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="1.4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <rect x="1" y="1" width="46" height="46" rx="14" fill="url(#moestikaLogoGrad)" opacity="0.18" />
        <rect x="1" y="1" width="46" height="46" rx="14" stroke="url(#moestikaLogoGrad)" strokeWidth="1.4" fill="none" />
        <text
          x="50%"
          y="54%"
          textAnchor="middle"
          dominantBaseline="middle"
          fontFamily="Inter, sans-serif"
          fontWeight="800"
          fontSize="19"
          fill="url(#moestikaLogoGrad)"
          filter="url(#moestikaInnerGlow)"
        >
          EM
        </text>
      </svg>
    </div>
  );
}
