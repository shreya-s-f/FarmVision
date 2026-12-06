import React from 'react';
import { Link } from 'react-router-dom';
import { Logo } from '../common/Logo';
import { Leaf, ShieldCheck, Globe } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="relative z-10 w-full border-t border-forest-green/15 dark:border-sage-green/15 bg-cream/90 dark:bg-deep-green/90 backdrop-blur-xl">
      <div className="w-full px-4 py-14 sm:px-8 lg:px-12 xl:px-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Logo />
            <p className="text-sm leading-relaxed text-forest-green/80 dark:text-sage-green/85">
              Whether you own two flower pots or twenty acres of farmland, FarmVision 3D helps you
              grow smarter with interactive 3D spaces, AI insights, and smart care scheduling.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full bg-forest-green/10 dark:bg-lime-accent/10 px-3 py-1 text-xs font-medium text-forest-green dark:text-lime-accent">
              <Leaf className="h-3.5 w-3.5" />
              Grow Smarter. Live Greener.
            </div>
          </div>

          <div>
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-deep-green dark:text-cream">
              Ecosystem
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-forest-green/80 dark:text-sage-green/80">
              <li>
                <Link to="/explorer" className="hover:text-forest-green dark:hover:text-lime-accent transition">
                  3D Garden & Farm Explorer
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-forest-green dark:hover:text-lime-accent transition">
                  Dual-Mode Dashboard
                </Link>
              </li>
              <li>
                <Link to="/doctor" className="hover:text-forest-green dark:hover:text-lime-accent transition">
                  AI Plant Doctor
                </Link>
              </li>
              <li>
                <Link to="/knowledge" className="hover:text-forest-green dark:hover:text-lime-accent transition">
                  Plant Knowledge Hub
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-deep-green dark:text-cream">
              Smart Tools
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-forest-green/80 dark:text-sage-green/80">
              <li>
                <Link to="/care-planner" className="hover:text-forest-green dark:hover:text-lime-accent transition">
                  Smart Care Planner
                </Link>
              </li>
              <li>
                <Link to="/analytics" className="hover:text-forest-green dark:hover:text-lime-accent transition">
                  Growth Analytics
                </Link>
              </li>
              <li>
                <Link to="/weather" className="hover:text-forest-green dark:hover:text-lime-accent transition">
                  Weather & Environment
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-forest-green dark:hover:text-lime-accent transition">
                  Create Free Account
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-deep-green dark:text-cream">
              Trust & Craft
            </h3>
            <div className="mt-4 space-y-3 text-sm text-forest-green/80 dark:text-sage-green/80">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="h-4 w-4 mt-0.5 shrink-0 text-forest-green dark:text-lime-accent" />
                <span>Private garden & farm records with JWT-protected ownership.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Globe className="h-4 w-4 mt-0.5 shrink-0 text-forest-green dark:text-lime-accent" />
                <span>AI insights clearly marked as decision support, never unverified claims.</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-forest-green/10 dark:border-sage-green/15 pt-6 text-xs text-forest-green/70 dark:text-sage-green/70 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} FarmVision 3D. Built for sustainable growers everywhere.</p>
          <p>Forest &middot; Sage &middot; Lime Botanical Design System</p>
        </div>
      </div>
    </footer>
  );
};
