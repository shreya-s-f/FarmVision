import React from 'react';
import { Sprout, Sun, Droplets, Sparkles } from 'lucide-react';

export const HeroFallback2D: React.FC = () => {
  return (
    <div className="relative h-[460px] sm:h-[540px] lg:h-[calc(100vh-8.5rem)] min-h-[460px] w-full rounded-3xl overflow-hidden border border-emerald-700/20 dark:border-sage-green/20 bg-gradient-to-br from-[#E5F7E3] via-[#C3E9C1] to-[#87C18B] dark:from-forest-green/40 dark:via-sage-green/15 dark:to-deep-green/80 p-8 flex flex-col justify-between shadow-glass">
      <div className="flex items-center justify-between">
        <span className="glass-pill rounded-full px-3 py-1 text-xs font-medium text-deep-green dark:text-lime-accent">
          2D Botanical Preview
        </span>
        <Sparkles className="h-5 w-5 text-forest-green dark:text-lime-accent animate-pulse-soft" />
      </div>

      <div className="grid grid-cols-3 gap-4 my-auto">
        {[
          { name: 'Crimson Rose', tag: 'Blooming • Morning Sun', icon: Sun },
          { name: 'Monstera Deliciosa', tag: 'Thriving • Water in 18h', icon: Sprout },
          { name: 'Variegated Snake Plant', tag: 'Optimal • Low Water', icon: Droplets },
        ].map((item) => (
          <div
            key={item.name}
            className="glass-card rounded-2xl p-4 flex flex-col items-center text-center gap-2"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/20 text-forest-green dark:text-lime-accent">
              <item.icon className="h-6 w-6" />
            </div>
            <p className="font-heading text-sm font-bold text-deep-green dark:text-cream">
              {item.name}
            </p>
            <span className="text-xs text-forest-green/75 dark:text-sage-green">{item.tag}</span>
          </div>
        ))}
      </div>

      <p className="text-xs text-center text-forest-green/80 dark:text-sage-green">
        Interactive 3D view renders automatically when WebGL is supported on your device.
      </p>
    </div>
  );
};
