import React from 'react';
import { motion } from 'framer-motion';

interface BotanicalBackgroundProps {
  variant?: 'hero' | 'app';
}

const FLOATING_LEAVES = [
  { left: '6%', top: '14%', size: 34, delay: 0, duration: 11, rotate: -18 },
  { left: '18%', top: '68%', size: 26, delay: 1.5, duration: 13, rotate: 24 },
  { left: '42%', top: '12%', size: 22, delay: 0.8, duration: 10, rotate: 12 },
  { left: '64%', top: '76%', size: 30, delay: 2.1, duration: 14, rotate: -28 },
  { left: '84%', top: '20%', size: 38, delay: 0.4, duration: 12, rotate: 32 },
  { left: '91%', top: '62%', size: 24, delay: 1.9, duration: 11, rotate: -14 },
];

const POLLEN_MOTES = [
  { left: '12%', top: '30%', size: 6, delay: 0, duration: 7 },
  { left: '28%', top: '52%', size: 8, delay: 1.2, duration: 9 },
  { left: '49%', top: '38%', size: 5, delay: 2.4, duration: 8 },
  { left: '72%', top: '26%', size: 7, delay: 0.6, duration: 10 },
  { left: '82%', top: '48%', size: 6, delay: 1.7, duration: 7.5 },
  { left: '36%', top: '82%', size: 8, delay: 2.9, duration: 9.5 },
  { left: '58%', top: '60%', size: 5, delay: 0.9, duration: 8.5 },
];

export const BotanicalBackground: React.FC<BotanicalBackgroundProps> = ({ variant = 'hero' }) => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Animated Ambient Canopy Glows */}
      <motion.div
        animate={{
          scale: [1, 1.12, 1],
          opacity: variant === 'hero' ? [0.35, 0.55, 0.35] : [0.16, 0.28, 0.16],
          x: [0, 30, 0],
          y: [0, -20, 0],
        }}
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -top-32 -left-24 h-[34rem] w-[34rem] rounded-full bg-lime-accent/20 blur-[110px]"
      />
      <motion.div
        animate={{
          scale: [1, 1.15, 1],
          opacity: variant === 'hero' ? [0.28, 0.48, 0.28] : [0.14, 0.24, 0.14],
          x: [0, -35, 0],
          y: [0, 25, 0],
        }}
        transition={{ duration: 17, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-1/3 -right-28 h-[38rem] w-[38rem] rounded-full bg-sage-green/20 blur-[120px]"
      />
      <motion.div
        animate={{
          scale: [1, 1.08, 1],
          opacity: [0.18, 0.32, 0.18],
        }}
        transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -bottom-36 left-1/3 h-[30rem] w-[30rem] rounded-full bg-emerald-500/15 blur-[100px]"
      />

      {/* Subtle Diagonal Sunbeams */}
      <motion.div
        animate={{ opacity: [0.06, 0.14, 0.06], rotate: [-14, -10, -14] }}
        transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -top-40 left-1/4 h-[140vh] w-56 bg-gradient-to-b from-lime-accent/25 via-lime-accent/5 to-transparent blur-2xl"
      />

      {/* Topographic Farm Contour Waves */}
      <svg
        className="absolute bottom-0 left-0 w-full h-56 opacity-[0.07] dark:opacity-[0.09] text-forest-green dark:text-lime-accent"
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

      {/* Drifting Botanical Leaves */}
      {FLOATING_LEAVES.map((leaf, i) => (
        <motion.svg
          key={i}
          width={leaf.size}
          height={leaf.size}
          viewBox="0 0 32 32"
          style={{ left: leaf.left, top: leaf.top }}
          className="absolute text-forest-green/20 dark:text-lime-accent/25"
          initial={{ y: 0, rotate: leaf.rotate, opacity: 0.4 }}
          animate={{
            y: [-16, 18, -16],
            x: [-10, 12, -10],
            rotate: [leaf.rotate, leaf.rotate + 18, leaf.rotate],
            opacity: [0.35, 0.75, 0.35],
          }}
          transition={{
            duration: leaf.duration,
            delay: leaf.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          <path
            fill="currentColor"
            d="M27 5C15 5 7 12 6 24c12-1 19-9 21-19Z"
          />
          <path
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
            fill="none"
            opacity="0.6"
            d="M6 26C12 20 18 14 25 7"
          />
        </motion.svg>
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
          className="absolute rounded-full bg-lime-accent/55 shadow-[0_0_14px_rgba(182,227,136,0.75)]"
          animate={{
            y: [0, -28, 0],
            x: [0, i % 2 === 0 ? 14 : -14, 0],
            opacity: [0.25, 0.9, 0.25],
            scale: [0.85, 1.25, 0.85],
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
