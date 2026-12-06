import React from 'react';
import { Sprout } from 'lucide-react';

interface LogoProps {
  compact?: boolean;
  className?: string;
}

export const Logo: React.FC<LogoProps> = ({ compact = false, className = '' }) => {
  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <div className="relative flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-forest-green via-forest-green to-deep-green border border-lime-accent/40 shadow-glow">
        <Sprout className="h-5 w-5 text-lime-accent" />
        <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-lime-accent ring-2 ring-deep-green" />
      </div>
      {!compact && (
        <div className="flex flex-col leading-none">
          <span className="font-heading text-lg font-bold tracking-tight text-deep-green dark:text-cream">
            FarmVision <span className="text-forest-green dark:text-lime-accent">3D</span>
          </span>
          <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-forest-green/70 dark:text-sage-green/80">
            Grow Smarter
          </span>
        </div>
      )}
    </div>
  );
};
