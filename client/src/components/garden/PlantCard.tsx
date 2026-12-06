import React from 'react';
import { Link } from 'react-router-dom';
import { Sprout, Droplets, Box, Stethoscope, Edit3, Trash2 } from 'lucide-react';
import { Plant } from '../../types';

interface PlantCardProps {
  plant: Plant;
  gardenName?: string;
  watering: boolean;
  onWater: (plant: Plant) => void;
  onEdit: (plant: Plant) => void;
  onDelete: (id: string) => void;
}

export const PlantCard: React.FC<PlantCardProps> = ({
  plant,
  gardenName,
  watering,
  onWater,
  onEdit,
  onDelete,
}) => {
  return (
    <div className="glass-card rounded-3xl p-5 space-y-3">
      {plant.photoUrl ? (
        <img
          src={plant.photoUrl}
          alt={plant.name}
          className="h-40 w-full rounded-2xl object-cover"
        />
      ) : (
        <div className="h-28 w-full rounded-2xl bg-gradient-to-br from-emerald-500/15 to-lime-accent/25 flex items-center justify-center">
          <Sprout className="h-10 w-10 text-forest-green dark:text-lime-accent" />
        </div>
      )}
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-heading text-lg font-bold">{plant.name}</h3>
          <p className="text-xs text-left text-forest-green/75 dark:text-sage-green">
            {gardenName ? `${gardenName} • ` : ''}
            {plant.category} &middot; {plant.locationLabel}
          </p>
        </div>
        <span
          className={`rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize shrink-0 ${
            plant.healthStatus === 'healthy'
              ? 'bg-emerald-500/20 text-forest-green dark:text-lime-accent'
              : 'bg-amber-500/20 text-amber-600 dark:text-amber-400'
          }`}
        >
          {plant.healthStatus.replace('_', ' ')}
        </span>
      </div>

      <div className="flex flex-wrap gap-2 text-[11px] text-forest-green/80 dark:text-sage-green">
        <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 capitalize">
          {plant.potType.replace('_', ' ')}
        </span>
        <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 capitalize">
          {plant.growthStage} &middot; {plant.heightCm}cm
        </span>
        <span className="rounded-full bg-sky-500/10 px-2.5 py-0.5">
          Every {plant.wateringFrequencyDays}d
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-forest-green/10 dark:border-sage-green/15 pt-3">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={watering}
            onClick={() => onWater(plant)}
            className="inline-flex items-center gap-1 rounded-full bg-sky-500/15 px-3 py-1.5 text-xs font-semibold text-sky-700 dark:text-sky-300 hover:bg-sky-500/25 transition"
          >
            <Droplets className="h-3.5 w-3.5" />
            {watering ? 'Watering...' : 'Water Now'}
          </button>
          <Link
            to="/explorer"
            className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-1.5 text-xs font-semibold text-forest-green dark:text-lime-accent hover:bg-emerald-500/25 transition"
            title="View in 3D"
          >
            <Box className="h-3.5 w-3.5" />
            3D
          </Link>
          <Link
            to="/doctor"
            className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-1.5 text-xs font-semibold text-forest-green dark:text-lime-accent hover:bg-emerald-500/25 transition"
            title="AI Plant Doctor"
          >
            <Stethoscope className="h-3.5 w-3.5" />
            AI
          </Link>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onEdit(plant)}
            aria-label={`Edit ${plant.name}`}
            className="rounded-lg p-1.5 hover:bg-forest-green/10"
          >
            <Edit3 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(plant._id)}
            aria-label={`Delete ${plant.name}`}
            className="rounded-lg p-1.5 text-red-500 hover:bg-red-500/10"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
