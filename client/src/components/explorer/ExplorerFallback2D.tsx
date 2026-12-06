import React from 'react';
import { Sprout, Tractor } from 'lucide-react';
import { CropZone, Plant } from '../../types';

interface ExplorerFallback2DProps {
  mode: 'home_garden' | 'agriculture';
  plants: Plant[];
  zones: CropZone[];
  onSelectPlant: (p: Plant) => void;
  onSelectZone: (z: CropZone) => void;
}

export const ExplorerFallback2D: React.FC<ExplorerFallback2DProps> = ({
  mode,
  plants,
  zones,
  onSelectPlant,
  onSelectZone,
}) => {
  return (
    <div className="h-full w-full p-6 overflow-y-auto bg-gradient-to-br from-forest-green/20 via-dark-card to-deep-green rounded-3xl">
      <p className="text-xs font-semibold uppercase tracking-wider text-lime-accent mb-4">
        2D Interactive Map Fallback (WebGL Unavailable)
      </p>
      {mode === 'home_garden' ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {plants.map((p) => (
            <button
              key={p._id}
              type="button"
              onClick={() => onSelectPlant(p)}
              className="glass-card rounded-2xl p-4 text-left space-y-2 hover:border-lime-accent/60 transition"
            >
              <div className="flex items-center justify-between">
                <Sprout className="h-5 w-5 text-lime-accent" />
                <span className="text-[11px] capitalize text-sage-green">{p.healthStatus}</span>
              </div>
              <p className="font-heading font-bold">{p.name}</p>
              <p className="text-xs text-sage-green">{p.locationLabel}</p>
            </button>
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {zones.map((z) => (
            <button
              key={z._id}
              type="button"
              onClick={() => onSelectZone(z)}
              className="glass-card rounded-2xl p-4 text-left space-y-2 hover:border-lime-accent/60 transition"
            >
              <div className="flex items-center justify-between">
                <Tractor className="h-5 w-5 text-lime-accent" />
                <span className="text-[11px] capitalize text-sage-green">{z.healthStatus}</span>
              </div>
              <p className="font-heading font-bold">
                {z.zoneName} &mdash; {z.cropName}
              </p>
              <p className="text-xs text-sage-green">{z.growthStage}</p>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
