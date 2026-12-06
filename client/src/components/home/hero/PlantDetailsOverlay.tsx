import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Droplets, Sun, HeartPulse, Sprout, Stethoscope, X } from 'lucide-react';
import { PotSpec } from './HeroPlantModels';

export const PlantDetailsOverlay: React.FC<{
  activePot: PotSpec | null;
  onClose: () => void;
}> = ({ activePot, onClose }) => {
  return (
    <AnimatePresence>
      {activePot && (
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 18 }}
          transition={{ duration: 0.24 }}
          className="absolute bottom-3.5 left-3.5 right-3.5 sm:left-auto sm:right-4 sm:w-[400px] z-20 rounded-2xl border border-emerald-700/25 bg-[#0E2E1E]/95 text-[#ECF7ED] p-4 backdrop-blur-xl shadow-2xl space-y-3"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-left text-[#A6DF74]">
                {activePot.category} &middot; {activePot.potType}
              </p>
              <h3 className="font-heading text-lg font-bold leading-tight">{activePot.name}</h3>
              <p className="text-xs italic text-left text-[#B7D7BA]">{activePot.species}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close plant details"
              className="rounded-full p-1 text-[#B7D7BA] hover:bg-white/10 hover:text-white transition"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs text-left">
            <div className="rounded-xl bg-white/10 px-3 py-2 flex items-center gap-2">
              <HeartPulse className="h-4 w-4 text-[#A6DF74] shrink-0" />
              <div>
                <p className="text-[10px] text-left text-[#B7D7BA]">Health</p>
                <p className="font-semibold text-left">{activePot.healthStatus}</p>
              </div>
            </div>
            <div className="rounded-xl bg-white/10 px-3 py-2 flex items-center gap-2">
              <Sprout className="h-4 w-4 text-[#A6DF74] shrink-0" />
              <div>
                <p className="text-[10px] text-left text-[#B7D7BA]">Stage &amp; Height</p>
                <p className="font-semibold text-left">
                  {activePot.growthStage} &middot; {activePot.heightCm} cm
                </p>
              </div>
            </div>
            <div className="rounded-xl bg-white/10 px-3 py-2 flex items-center gap-2">
              <Droplets className="h-4 w-4 text-sky-300 shrink-0" />
              <div>
                <p className="text-[10px] text-left text-[#B7D7BA]">Watering Schedule</p>
                <p className="font-semibold text-left">{activePot.watering}</p>
              </div>
            </div>
            <div className="rounded-xl bg-white/10 px-3 py-2 flex items-center gap-2">
              <Sun className="h-4 w-4 text-amber-300 shrink-0" />
              <div>
                <p className="text-[10px] text-left text-[#B7D7BA]">Sunlight</p>
                <p className="font-semibold text-left">{activePot.sunlight}</p>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 rounded-xl bg-[#A6DF74]/15 border border-[#A6DF74]/30 px-3 py-2 text-[11px]">
            <span className="flex items-center gap-1.5 text-[#D8F7B8]">
              <Stethoscope className="h-3.5 w-3.5 shrink-0" />
              {activePot.aiNote}
            </span>
            <span className="text-[#A6DF74] font-semibold shrink-0">{activePot.fertilizer}</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
