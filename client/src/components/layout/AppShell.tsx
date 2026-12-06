import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Sprout,
  Tractor,
  Box,
  Stethoscope,
  CalendarCheck2,
  BarChart3,
  CloudSun,
  BookOpen,
  Bell,
  Settings,
  Shield,
  LogOut,
  Menu,
  X,
  Sun,
  Moon,
} from 'lucide-react';
import { Logo } from '../common/Logo';
import { BotanicalBackground } from '../common/BotanicalBackground';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { AppMode } from '../../types';

interface AppShellProps {
  title: string;
  subtitle?: string;
  unreadCount?: number;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  title,
  subtitle,
  unreadCount = 0,
  children,
}) => {
  const { user, logout, switchMode } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [switching, setSwitching] = useState(false);

  const mode: AppMode = user?.activeMode || 'home_garden';

  const navItems = [
    { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
    {
      label: mode === 'home_garden' ? 'My Garden' : 'My Farm',
      to: '/my-space',
      icon: mode === 'home_garden' ? Sprout : Tractor,
    },
    { label: '3D Explorer', to: '/explorer', icon: Box },
    { label: 'AI Plant Doctor', to: '/doctor', icon: Stethoscope },
    { label: 'Care Planner', to: '/care-planner', icon: CalendarCheck2 },
    { label: 'Growth Analytics', to: '/analytics', icon: BarChart3 },
    { label: 'Weather', to: '/weather', icon: CloudSun },
    { label: 'Knowledge Hub', to: '/knowledge', icon: BookOpen },
    { label: 'Notifications', to: '/notifications', icon: Bell, badge: unreadCount },
    { label: 'Profile & Settings', to: '/settings', icon: Settings },
  ];

  if (user?.role === 'admin') {
    navItems.push({ label: 'Admin Console', to: '/admin', icon: Shield });
  }

  const handleModeSwitch = async (next: AppMode) => {
    if (next === mode || switching) return;
    setSwitching(true);
    try {
      await switchMode(next);
    } finally {
      setSwitching(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between p-5">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Link to="/" onClick={() => setSidebarOpen(false)}>
            <Logo />
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden rounded-xl p-1.5 text-forest-green dark:text-sage-green"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="rounded-2xl border border-forest-green/15 dark:border-sage-green/20 bg-forest-green/5 dark:bg-deep-green/70 p-1.5">
          <p className="px-2 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-forest-green/70 dark:text-sage-green/70">
            Active Ecosystem Mode
          </p>
          <div className="grid grid-cols-2 gap-1">
            <button
              type="button"
              disabled={switching}
              onClick={() => handleModeSwitch('home_garden')}
              className={`flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-semibold transition ${
                mode === 'home_garden'
                  ? 'bg-lime-accent text-deep-green shadow-sm'
                  : 'text-forest-green/80 dark:text-sage-green hover:bg-forest-green/10'
              }`}
            >
              <Sprout className="h-3.5 w-3.5" />
              Garden
            </button>
            <button
              type="button"
              disabled={switching}
              onClick={() => handleModeSwitch('agriculture')}
              className={`flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-semibold transition ${
                mode === 'agriculture'
                  ? 'bg-lime-accent text-deep-green shadow-sm'
                  : 'text-forest-green/80 dark:text-sage-green hover:bg-forest-green/10'
              }`}
            >
              <Tractor className="h-3.5 w-3.5" />
              Farm
            </button>
          </div>
        </div>

        <nav className="space-y-1" aria-label="Workspace navigation">
          {navItems.map((item) => {
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  active
                    ? 'bg-forest-green text-cream dark:bg-lime-accent dark:text-deep-green font-semibold shadow-sm'
                    : 'text-forest-green/85 dark:text-sage-green hover:bg-forest-green/10 dark:hover:bg-forest-green/35'
                }`}
              >
                <span className="flex items-center gap-3">
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </span>
                {item.badge ? (
                  <span className="rounded-full bg-red-500 px-2 py-0.5 text-[10px] font-bold text-white">
                    {item.badge}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 border-t border-forest-green/10 dark:border-sage-green/15 pt-4">
        <div className="flex items-center gap-3 px-2">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-lime-accent/25 font-heading text-sm font-bold text-forest-green dark:text-lime-accent">
            {user?.fullName?.slice(0, 2).toUpperCase() || 'FV'}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{user?.fullName}</p>
            <p className="truncate text-xs text-forest-green/70 dark:text-sage-green/80">
              {user?.location?.city || user?.preferredGrowingEnvironment || 'Grower'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-red-600 dark:text-red-300 hover:bg-red-500/10 transition"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="relative min-h-screen w-full bg-cream dark:bg-dark-bg text-deep-green dark:text-cream flex">
      <BotanicalBackground variant="app" />
      {/* Desktop Sidebar */}
      <aside className="relative z-10 hidden lg:block w-72 shrink-0 border-r border-forest-green/10 dark:border-sage-green/15 bg-white/60 dark:bg-deep-green/70 backdrop-blur-xl">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-72 bg-cream dark:bg-deep-green h-full shadow-2xl overflow-y-auto">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="relative z-10 flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 border-b border-forest-green/10 dark:border-sage-green/15 bg-cream/85 dark:bg-dark-bg/85 backdrop-blur-xl px-4 py-4 sm:px-8 lg:px-10">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden rounded-xl border border-forest-green/15 dark:border-sage-green/20 p-2"
                aria-label="Open sidebar"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <h1 className="font-heading text-xl sm:text-2xl font-bold truncate">{title}</h1>
                {subtitle && (
                  <p className="text-xs sm:text-sm text-forest-green/75 dark:text-sage-green truncate">
                    {subtitle}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Toggle theme"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-forest-green/15 dark:border-sage-green/20 bg-white/70 dark:bg-dark-card text-forest-green dark:text-lime-accent"
              >
                {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
              <Link
                to="/notifications"
                aria-label="Notifications"
                className="relative flex h-9 w-9 items-center justify-center rounded-full border border-forest-green/15 dark:border-sage-green/20 bg-white/70 dark:bg-dark-card"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-red-500" />
                )}
              </Link>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 xl:px-10 w-full">{children}</main>
      </div>
    </div>
  );
};
