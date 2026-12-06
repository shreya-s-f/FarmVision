import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Sun, Moon, Sparkles, ArrowRight } from 'lucide-react';
import { Logo } from '../common/Logo';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';

const navLinks = [
  { label: 'About', href: '/#about' },
  { label: 'Home Garden', href: '/#home-garden' },
  { label: 'Agriculture', href: '/#agriculture' },
  { label: 'AI Doctor', href: '/#ai-doctor' },
  { label: 'How It Works', href: '/#how-it-works' },
];

export const Navbar: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-forest-green/10 dark:border-sage-green/10 bg-cream/80 dark:bg-dark-bg/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link to="/" aria-label="FarmVision 3D Home" className="focus:outline-none">
          <Logo />
        </Link>

        <nav className="hidden md:flex items-center gap-7" aria-label="Primary navigation">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="text-sm font-medium text-forest-green/80 dark:text-sage-green/90 hover:text-forest-green dark:hover:text-lime-accent transition-colors"
            >
              {link.label}
            </a>
          ))}
          <Link
            to="/explorer"
            className={`inline-flex items-center gap-1.5 text-sm font-semibold transition-colors ${
              location.pathname === '/explorer'
                ? 'text-lime-accent'
                : 'text-forest-green dark:text-lime-accent/90 hover:text-lime-accent'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            3D Explorer
          </Link>
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-forest-green/15 dark:border-sage-green/20 bg-white/70 dark:bg-dark-card text-forest-green dark:text-lime-accent hover:border-lime-accent/50 transition"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          {user ? (
            <>
              <Link to="/dashboard" className="btn-primary py-2.5 px-5 text-sm">
                Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
              <button
                type="button"
                onClick={() => logout()}
                className="px-3 py-2 text-sm font-medium text-deep-green dark:text-cream hover:text-forest-green dark:hover:text-lime-accent transition"
              >
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="px-4 py-2 text-sm font-medium text-deep-green dark:text-cream hover:text-forest-green dark:hover:text-lime-accent transition"
              >
                Sign In
              </Link>
              <Link to="/register" className="btn-primary py-2.5 px-5 text-sm">
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Link>
            </>
          )}
        </div>

        <div className="flex md:hidden items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-forest-green/15 dark:border-sage-green/20 bg-white/70 dark:bg-dark-card text-forest-green dark:text-lime-accent"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-forest-green/15 dark:border-sage-green/20 bg-white/70 dark:bg-dark-card text-deep-green dark:text-cream"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-forest-green/10 dark:border-sage-green/15 bg-cream/95 dark:bg-dark-bg/95 backdrop-blur-xl overflow-hidden"
          >
            <div className="flex flex-col gap-3 px-4 py-5">
              {navLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-deep-green dark:text-cream hover:bg-forest-green/10 dark:hover:bg-forest-green/40"
                >
                  {link.label}
                </a>
              ))}
              <Link
                to="/explorer"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-semibold text-forest-green dark:text-lime-accent hover:bg-forest-green/10"
              >
                Explore 3D Garden
              </Link>
              <div className="mt-2 flex gap-3">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="btn-secondary flex-1 py-2.5 text-sm"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="btn-primary flex-1 py-2.5 text-sm"
                >
                  Get Started
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
