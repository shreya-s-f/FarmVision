import React from 'react';
import { motion } from 'framer-motion';

interface BotanicalBackgroundProps {
  variant?: 'hero' | 'app';
}

const DRIFTING_LEAVES = [
  { left: '4%', top: '10%', size: 46, delay: 0, duration: 12, rotate: -22, kind: 'monstera' },
  { left: '16%', top: '66%', size: 38, delay: 1.4, duration: 14, rotate: 28, kind: 'rose' },
  { left: '34%', top: '14%', size: 30, delay: 0.7, duration: 10, rotate: 14, kind: 'fern' },
  { left: '52%', top: '78%', size: 42, delay: 2.0, duration: 15, rotate: -30, kind: 'monstera' },
  { left: '72%', top: '16%', size: 34, delay: 0.5, duration: 11, rotate: 36, kind: 'rose' },
  { left: '88%', top: '54%', size: 48, delay: 1.8, duration: 13, rotate: -16, kind: 'fern' },
  { left: '25%', top: '42%', size: 28, delay: 2.6, duration: 12, rotate: 42, kind: 'rose' },
  { left: '62%', top: '38%', size: 32, delay: 1.1, duration: 11.5, rotate: -34, kind: 'fern' },
  { left: '92%', top: '12%', size: 36, delay: 0.9, duration: 13.5, rotate: 20, kind: 'monstera' },
  { left: '8%', top: '86%', size: 34, delay: 2.3, duration: 12.5, rotate: -12, kind: 'fern' },
];

const POLLEN_MOTES = [
  { left: '10%', top: '26%', size: 7, delay: 0, duration: 7 },
  { left: '24%', top: '50%', size: 9, delay: 1.2, duration: 9 },
  { left: '44%', top: '34%', size: 6, delay: 2.4, duration: 8 },
  { left: '68%', top: '24%', size: 8, delay: 0.6, duration: 10 },
  { left: '80%', top: '46%', size: 7, delay: 1.7, duration: 7.5 },
  { left: '34%', top: '80%', size: 9, delay: 2.9, duration: 9.5 },
  { left: '56%', top: '58%', size: 6, delay: 0.9, duration: 8.5 },
  { left: '90%', top: '76%', size: 7, delay: 1.5, duration: 8 },
];

function LeafGraphic({ kind, size }: { kind: string; size: number }) {
  if (kind === 'monstera') {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <path
          d="M32 6C17 10 10 23 12 37c1 6 5 11 10 14 2-4 5-6 8-6v12h4V45c3 0 6 2 8 6 5-3 9-8 10-14 2-14-5-27-20-31Zm-12 18c4 0 7 2 8 4-3 1-6 1-9-1 0-1 0-2 1-3Zm24 0c1 1 1 2 1 3-3 2-6 2-9 1 1-2 4-4 8-4Zm-22 11c4 1 6 2 8 5-4 1-7 0-10-2 0-1 1-2 2-3Zm20 0c1 1 2 2 2 3-3 2-6 3-10 2 2-3 4-4 8-5Z"
          fill="currentColor"
        />
      </svg>
    );
  }
  if (kind === 'fern') {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <path
          d="M12 54C20 40 32 26 52 10"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M18 45c-4-4-3-10 2-12 2 4 1 9-2 12Zm6-7c-4-4-2-10 3-12 2 4 0 9-3 12Zm7-7c-4-4-2-10 3-11 2 4 0 8-3 11Zm7-7c-3-4-2-9 3-10 2 3 0 7-3 10Zm-14 23c4 3 10 2 12-3-4-2-9 0-12 3Zm7-8c4 3 10 2 11-3-4-2-8 0-11 3Zm7-7c4 2 9 1 10-3-3-2-7 0-10 3Z"
          fill="currentColor"
        />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
      <path
        d="M40 8C23 8 11 18 10 35c17-1 27-12 30-27Z"
        fill="currentColor"
      />
      <path
        d="M8 38C16 30 26 21 37 11"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.6"
      />
    </svg>
  );
}

export const BotanicalBackground: React.FC<BotanicalBackgroundProps> = ({ variant = 'hero' }) => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Sunlit Light-Green Canopy Glows */}
      <motion.div
        animate={{
          scale: [1, 1.12, 1],
          opacity: variant === 'hero' ? [0.45, 0.7, 0.45] : [0.28, 0.42, 0.28],
          x: [0, 35, 0],
          y: [0, -25, 0],
        }}
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -top-32 -left-24 h-[36rem] w-[36rem] rounded-full bg-[#A6DF74]/35 dark:bg-lime-accent/20 blur-[110px]"
      />
      <motion.div
        animate={{
          scale: [1, 1.15, 1],
          opacity: variant === 'hero' ? [0.35, 0.58, 0.35] : [0.22, 0.35, 0.22],
          x: [0, -35, 0],
          y: [0, 25, 0],
        }}
        transition={{ duration: 17, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-1/4 -right-28 h-[40rem] w-[40rem] rounded-full bg-[#7FD18B]/30 dark:bg-sage-green/20 blur-[120px]"
      />
      <motion.div
        animate={{ scale: [1, 1.1, 1], opacity: [0.25, 0.45, 0.25] }}
        transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -bottom-36 left-1/3 h-[32rem] w-[32rem] rounded-full bg-[#9DE49E]/30 dark:bg-emerald-500/15 blur-[100px]"
      />

      {/* Corner Swaying Botanical Silhouette Clusters */}
      <motion.div
        animate={{ rotate: [-2, 3, -2] }}
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -top-6 -left-6 text-emerald-700/15 dark:text-lime-accent/15 origin-top-left"
      >
        <LeafGraphic kind="monstera" size={210} />
      </motion.div>
      <motion.div
        animate={{ rotate: [2, -3, 2] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -bottom-6 -right-4 text-emerald-800/15 dark:text-lime-accent/15 origin-bottom-right"
      >
        <LeafGraphic kind="fern" size={240} />
      </motion.div>

      {/* Warm Morning Sunbeams */}
      <motion.div
        animate={{ opacity: [0.12, 0.24, 0.12], rotate: [-16, -11, -16] }}
        transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -top-40 left-1/4 h-[140vh] w-64 bg-gradient-to-b from-[#D7F9B2]/50 via-[#B6E388]/15 to-transparent blur-2xl"
      />

      {/* Topographic Farm Contour Waves */}
      <svg
        className="absolute bottom-0 left-0 w-full h-60 opacity-[0.12] dark:opacity-[0.1] text-emerald-700 dark:text-lime-accent"
        viewBox="0 0 1440 320"
        preserveAspectRatio="none"
      >
        <path
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          d="M0,192 C240,120 480,260 720,192 C960,124 1200,240 1440,176"
        />
        <path
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
          d="M0,240 C300,160 600,290 900,220 C1150,160 1300,250 1440,210"
        />
        <path
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
          d="M0,280 C360,220 720,310 1080,250 C1260,220 1360,275 1440,255"
        />
      </svg>

      {/* Drifting Botanical Leaves (Monstera, Fern, Rose) */}
      {DRIFTING_LEAVES.map((leaf, i) => (
        <motion.div
          key={i}
          style={{ left: leaf.left, top: leaf.top }}
          className="absolute text-emerald-700/25 dark:text-lime-accent/25"
          initial={{ y: 0, rotate: leaf.rotate, opacity: 0.45 }}
          animate={{
            y: [-20, 22, -20],
            x: [-14, 16, -14],
            rotate: [leaf.rotate, leaf.rotate + 22, leaf.rotate],
            opacity: [0.38, 0.78, 0.38],
          }}
          transition={{
            duration: leaf.duration,
            delay: leaf.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          <LeafGraphic kind={leaf.kind} size={leaf.size} />
        </motion.div>
      ))}

      {/* Glowing Pollen / Dew Motes */}
      {POLLEN_MOTES.map((mote, i) => (
        <motion.span
          key={i}
          style={{
            left: mote.left,
            top: mote.top,
            width: mote.size,
            height: mote.size,
          }}
          className="absolute rounded-full bg-emerald-500/45 dark:bg-lime-accent/60 shadow-[0_0_16px_rgba(116,204,104,0.7)]"
          animate={{
            y: [0, -30, 0],
            x: [0, i % 2 === 0 ? 16 : -16, 0],
            opacity: [0.3, 0.9, 0.3],
            scale: [0.85, 1.3, 0.85],
          }}
          transition={{
            duration: mote.duration,
            delay: mote.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  );
};
