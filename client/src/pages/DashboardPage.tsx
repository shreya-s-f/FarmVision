import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sprout,
  Tractor,
  HeartPulse,
  AlertTriangle,
  Droplets,
  Plus,
  Stethoscope,
  Box,
  CalendarCheck2,
  CloudSun,
  ArrowRight,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { AppShell } from '../components/layout/AppShell';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';

interface DashboardSummary {
  mode: 'home_garden' | 'agriculture';
  stats: {
    spacesCount: number;
    totalEntities: number;
    healthyCount: number;
    attentionCount: number;
    wateringDueCount: number;
    unreadNotifications: number;
  };
  todaysTasks: Array<{
    _id: string;
    title: string;
    targetName: string;
    taskType: string;
    nextDueDate: string;
  }>;
  recentAnalyses: Array<{
    _id: string;
    plantName: string;
    possibleIssue: string;
    severity: string;
    createdAt: string;
  }>;
  growthSeries: Array<{
    date: string;
    heightCm: number;
    healthScore: number;
    name: string;
  }>;
  previewItems: Array<{
    _id: string;
    name?: string;
    cropName?: string;
    zoneName?: string;
    healthStatus: string;
  }>;
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export const DashboardPage: React.FC = () => {
  const { user, switchMode } = useAuth();
  const mode = user?.activeMode || 'home_garden';
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    apiRequest<DashboardSummary>(`/dashboard?mode=${mode}`)
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Could not load dashboard.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [mode]);

  const isGarden = mode === 'home_garden';
  const stats = data?.stats;

  return (
    <AppShell
      title={`${getGreeting()}, ${user?.fullName?.split(' ')[0] || 'Grower'}`}
      subtitle={
        isGarden
          ? 'Home Garden Mode — Flower pots, balconies & indoor plants'
          : 'Agriculture Mode — Farms, greenhouses & crop zones'
      }
      unreadCount={stats?.unreadNotifications || 0}
    >
      <div className="space-y-6">
        {/* Top Mode & Quick Actions Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <Link to="/my-space" className="btn-primary py-2.5 px-4 text-sm">
              <Plus className="h-4 w-4" />
              {isGarden ? 'Add Plant' : 'Add Crop Zone'}
            </Link>
            <Link to="/doctor" className="btn-secondary py-2.5 px-4 text-sm">
              <Stethoscope className="h-4 w-4" />
              AI Plant Doctor
            </Link>
            <Link to="/explorer" className="btn-secondary py-2.5 px-4 text-sm">
              <Box className="h-4 w-4" />
              Explore 3D {isGarden ? 'Garden' : 'Farm'}
            </Link>
            <Link to="/care-planner" className="btn-secondary py-2.5 px-4 text-sm">
              <CalendarCheck2 className="h-4 w-4" />
              Care Planner
            </Link>
          </div>

          <button
            type="button"
            onClick={() => switchMode(isGarden ? 'agriculture' : 'home_garden')}
            className="glass-pill rounded-full px-4 py-2 text-xs font-semibold text-forest-green dark:text-lime-accent hover:border-lime-accent transition"
          >
            Switch to {isGarden ? 'Agriculture Mode' : 'Home Garden Mode'}
          </button>
        </div>

        {error && (
          <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-700 dark:text-red-300">
            {error}
          </div>
        )}

        {/* KPI Cards */}
        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="glass-card rounded-3xl p-6 h-28 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="glass-card rounded-3xl p-5 space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-forest-green/70 dark:text-sage-green">
                <span>{isGarden ? 'Total Plants' : 'Crop Zones'}</span>
                {isGarden ? (
                  <Sprout className="h-4 w-4 text-lime-accent" />
                ) : (
                  <Tractor className="h-4 w-4 text-lime-accent" />
                )}
              </div>
              <p className="font-heading text-3xl font-extrabold">{stats?.totalEntities ?? 0}</p>
              <p className="text-xs text-forest-green/70 dark:text-sage-green">
                Across {stats?.spacesCount ?? 0} {isGarden ? 'gardens' : 'farms'}
              </p>
            </div>

            <div className="glass-card rounded-3xl p-5 space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-forest-green/70 dark:text-sage-green">
                <span>Healthy</span>
                <HeartPulse className="h-4 w-4 text-emerald-500" />
              </div>
              <p className="font-heading text-3xl font-extrabold text-emerald-600 dark:text-lime-accent">
                {stats?.healthyCount ?? 0}
              </p>
              <p className="text-xs text-forest-green/70 dark:text-sage-green">
                Optimal growth condition
              </p>
            </div>

            <div className="glass-card rounded-3xl p-5 space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-forest-green/70 dark:text-sage-green">
                <span>Needs Attention</span>
                <AlertTriangle className="h-4 w-4 text-amber-500" />
              </div>
              <p className="font-heading text-3xl font-extrabold text-amber-500">
                {stats?.attentionCount ?? 0}
              </p>
              <p className="text-xs text-forest-green/70 dark:text-sage-green">
                Flagged for checkup
              </p>
            </div>

            <div className="glass-card rounded-3xl p-5 space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-forest-green/70 dark:text-sage-green">
                <span>Watering Due</span>
                <Droplets className="h-4 w-4 text-sky-400" />
              </div>
              <p className="font-heading text-3xl font-extrabold text-sky-500 dark:text-sky-300">
                {stats?.wateringDueCount ?? 0}
              </p>
              <p className="text-xs text-forest-green/70 dark:text-sage-green">
                Scheduled through today
              </p>
            </div>
          </div>
        )}

        {/* Onboarding Empty State for New Users */}
        {!loading && stats && stats.totalEntities === 0 && (
          <div className="glass-card rounded-3xl p-8 bg-gradient-to-br from-forest-green/15 via-transparent to-lime-accent/15 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <span className="inline-flex items-center gap-1.5 rounded-full glass-pill px-3 py-1 text-xs font-semibold text-forest-green dark:text-lime-accent">
                <Sparkles className="h-3.5 w-3.5" />
                Welcome to FarmVision 3D
              </span>
              <h2 className="font-heading text-2xl font-bold">
                {isGarden
                  ? 'Create Your First Virtual Garden & Flower Pots'
                  : 'Register Your First Farm & Crop Zone'}
              </h2>
              <p className="text-sm text-forest-green/80 dark:text-sage-green">
                {isGarden
                  ? 'Add your balcony, indoor shelf, or terrace pots to unlock 3D visualization, watering schedules, and AI leaf diagnostics.'
                  : 'Set up your agricultural farm, map crop zones, record planting dates, and monitor crop health across fields.'}
              </p>
            </div>
            <Link to="/my-space" className="btn-primary shrink-0">
              {isGarden ? 'Set Up My Garden' : 'Set Up My Farm'}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}

        {/* Main Bento Grid */}
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Growth & Health Analytics Chart */}
          <div className="lg:col-span-7 glass-card rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-heading text-lg font-bold">Growth &amp; Health Overview</h2>
                <p className="text-xs text-forest-green/70 dark:text-sage-green">
                  Recorded measurements from your logged entries
                </p>
              </div>
              <Link
                to="/analytics"
                className="text-xs font-semibold text-forest-green dark:text-lime-accent hover:underline"
              >
                Full Analytics
              </Link>
            </div>

            {data?.growthSeries && data.growthSeries.length > 0 ? (
              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.growthSeries}>
                    <defs>
                      <linearGradient id="fvGrowth" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#B6E388" stopOpacity={0.5} />
                        <stop offset="95%" stopColor="#B6E388" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(168,195,160,0.18)" />
                    <XAxis dataKey="date" stroke="#A8C3A0" fontSize={11} />
                    <YAxis stroke="#A8C3A0" fontSize={11} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0B2118',
                        borderColor: 'rgba(182,227,136,0.3)',
                        borderRadius: '12px',
                        color: '#F6F5ED',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="healthScore"
                      name="Health Score"
                      stroke="#B6E388"
                      fillOpacity={1}
                      fill="url(#fvGrowth)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-52 rounded-2xl border border-dashed border-forest-green/20 dark:border-sage-green/25 flex flex-col items-center justify-center text-center p-6 space-y-2">
                <p className="text-sm font-medium">No growth measurements recorded yet</p>
                <p className="text-xs text-forest-green/70 dark:text-sage-green max-w-sm">
                  Log real plant height or crop inspection scores in Growth Analytics to build your
                  time-series chart.
                </p>
                <Link to="/analytics" className="btn-secondary py-2 px-4 text-xs mt-1">
                  Log Measurement
                </Link>
              </div>
            )}
          </div>

          {/* 3D Preview & Weather Widget */}
          <div className="lg:col-span-5 space-y-6">
            <div className="glass-card rounded-3xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-heading text-lg font-bold">
                  3D {isGarden ? 'Garden' : 'Farm'} Preview
                </h2>
                <Link
                  to="/explorer"
                  className="text-xs font-semibold text-forest-green dark:text-lime-accent hover:underline"
                >
                  Open 3D Scene
                </Link>
              </div>
              <div className="rounded-2xl bg-gradient-to-br from-forest-green/35 via-deep-green to-dark-bg p-5 border border-lime-accent/20 text-cream space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-lime-accent">
                    {data?.previewItems?.length || 0} active {isGarden ? 'pots' : 'zones'} synced
                  </span>
                  <Box className="h-4 w-4 text-lime-accent" />
                </div>
                <div className="flex flex-wrap gap-2">
                  {(data?.previewItems || []).map((item) => (
                    <span
                      key={item._id}
                      className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium"
                    >
                      {item.name || item.cropName || item.zoneName}
                    </span>
                  ))}
                  {(!data?.previewItems || data.previewItems.length === 0) && (
                    <span className="text-xs text-sage-green">
                      Your registered plants &amp; crops will appear here in 3D.
                    </span>
                  )}
                </div>
                <Link to="/explorer" className="btn-primary py-2 px-4 text-xs w-fit">
                  Launch Interactive 3D
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            <div className="glass-card rounded-3xl p-6 flex items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-forest-green/70 dark:text-sage-green">
                  <CloudSun className="h-4 w-4 text-lime-accent" />
                  Local Environment
                </div>
                <p className="font-heading text-lg font-bold">
                  {user?.location?.city || 'Set your city in Profile'}
                </p>
                <p className="text-xs text-forest-green/75 dark:text-sage-green">
                  View live forecast &amp; plant-care weather alerts
                </p>
              </div>
              <Link to="/weather" className="btn-secondary py-2 px-4 text-xs shrink-0">
                Weather
              </Link>
            </div>
          </div>

          {/* Today's Care Activities */}
          <div className="lg:col-span-6 glass-card rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-lg font-bold">Today&apos;s Care Activities</h2>
              <Link
                to="/care-planner"
                className="text-xs font-semibold text-forest-green dark:text-lime-accent hover:underline"
              >
                Manage All
              </Link>
            </div>
            {data?.todaysTasks && data.todaysTasks.length > 0 ? (
              <ul className="space-y-2.5">
                {data.todaysTasks.map((t) => (
                  <li
                    key={t._id}
                    className="flex items-center justify-between rounded-2xl border border-forest-green/10 dark:border-sage-green/15 bg-white/40 dark:bg-deep-green/50 px-4 py-3"
                  >
                    <div className="flex items-center gap-3">
                      <CheckCircle2 className="h-4 w-4 text-lime-accent" />
                      <div>
                        <p className="text-sm font-semibold">{t.title}</p>
                        <p className="text-xs text-forest-green/70 dark:text-sage-green">
                          {t.targetName} &middot; {t.taskType}
                        </p>
                      </div>
                    </div>
                    <span className="text-[11px] font-medium text-amber-500">Due Today</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-forest-green/75 dark:text-sage-green">
                No care tasks due right now. Schedule watering or fertilizing in the Care Planner.
              </p>
            )}
          </div>

          {/* Recent AI Diagnosis */}
          <div className="lg:col-span-6 glass-card rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-lg font-bold">Recent AI Plant Doctor Reports</h2>
              <Link
                to="/doctor"
                className="text-xs font-semibold text-forest-green dark:text-lime-accent hover:underline"
              >
                New Scan
              </Link>
            </div>
            {data?.recentAnalyses && data.recentAnalyses.length > 0 ? (
              <ul className="space-y-2.5">
                {data.recentAnalyses.map((a) => (
                  <li
                    key={a._id}
                    className="flex items-center justify-between rounded-2xl border border-forest-green/10 dark:border-sage-green/15 bg-white/40 dark:bg-deep-green/50 px-4 py-3"
                  >
                    <div>
                      <p className="text-sm font-semibold">{a.plantName}</p>
                      <p className="text-xs text-forest-green/70 dark:text-sage-green">
                        Possible issue: {a.possibleIssue}
                      </p>
                    </div>
                    <span className="rounded-full bg-lime-accent/20 px-2.5 py-1 text-[11px] font-semibold capitalize text-forest-green dark:text-lime-accent">
                      {a.severity}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-forest-green/75 dark:text-sage-green">
                No AI leaf scans saved yet. Upload a plant photo in AI Plant Doctor for advisory
                health insights.
              </p>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
};
