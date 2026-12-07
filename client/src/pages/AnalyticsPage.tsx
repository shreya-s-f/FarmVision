import React, { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { AppShell } from '../components/layout/AppShell';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';
import { CropZone, Plant } from '../types';

interface GrowthRecordItem {
  _id: string;
  targetName: string;
  recordedAt: string;
  heightCm: number | null;
  leafCount: number | null;
  healthScore: number | null;
  stage: string;
  photoUrl: string;
  notes: string;
}

interface AnalyticsPayload {
  summary: {
    totalRecords: number;
    completedCareTasks: number;
    activeSchedules: number;
    aiReportsCount: number;
  };
  records: GrowthRecordItem[];
  careActivitySeries: Array<{ date: string; watering: number; otherCare: number }>;
  comparison: Array<{ name: string; heightCm?: number; areaAcres?: number; status: string }>;
  aiSeverityCounts: Array<{ severity: string; count: number }>;
}

export const AnalyticsPage: React.FC = () => {
  const { user } = useAuth();
  const mode = user?.activeMode || 'home_garden';

  const [range, setRange] = useState<'weekly' | 'monthly'>('weekly');
  const [data, setData] = useState<AnalyticsPayload | null>(null);
  const [plants, setPlants] = useState<Plant[]>([]);
  const [zones, setZones] = useState<CropZone[]>([]);

  const [form, setForm] = useState({
    refId: '',
    targetName: '',
    heightCm: '',
    leafCount: '',
    healthScore: '88',
    stage: 'vegetative',
    photoUrl: '',
    notes: '',
  });
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    try {
      const [aRes, entRes] = await Promise.all([
        apiRequest<AnalyticsPayload>(`/analytics?mode=${mode}&range=${range}`),
        mode === 'home_garden'
          ? apiRequest<{ plants: Plant[] }>('/gardens/plants')
          : apiRequest<{ zones: CropZone[] }>('/farms/zones'),
      ]);
      setData(aRes);
      if ('plants' in entRes) setPlants(entRes.plants);
      else setZones(entRes.zones);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load analytics.');
    }
  }, [mode, range]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handlePhotoUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const res = await apiRequest<{ url: string }>('/uploads/image', { method: 'POST', body: fd });
      setForm((f) => ({ ...f, photoUrl: res.url }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Photo upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleAddRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await apiRequest('/analytics/records', {
        method: 'POST',
        body: JSON.stringify({
          mode,
          plantId: mode === 'home_garden' && form.refId ? form.refId : null,
          cropZoneId: mode === 'agriculture' && form.refId ? form.refId : null,
          targetName: form.targetName,
          heightCm: form.heightCm ? Number(form.heightCm) : null,
          leafCount: form.leafCount ? Number(form.leafCount) : null,
          healthScore: form.healthScore ? Number(form.healthScore) : null,
          stage: form.stage,
          photoUrl: form.photoUrl,
          notes: form.notes,
        }),
      });
      setForm((f) => ({ ...f, heightCm: '', leafCount: '', photoUrl: '', notes: '' }));
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to log growth measurement.');
    }
  };

  const handleDeleteRecord = async (id: string) => {
    setError('');
    try {
      await apiRequest(`/analytics/records/${id}`, { method: 'DELETE' });
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete growth measurement.');
    }
  };

  const chartRecords = (data?.records || []).map((r) => ({
    date: new Date(r.recordedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    heightCm: r.heightCm ?? 0,
    healthScore: r.healthScore ?? 0,
    name: r.targetName,
  }));

  const photoRecords = (data?.records || []).filter((r) => r.photoUrl);

  return (
    <AppShell
      title="Growth Analytics & Progress"
      subtitle="Recorded measurements, watering activity, AI trends, and progress photos"
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-2">
            {(['weekly', 'monthly'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRange(r)}
                className={`rounded-full px-4 py-2 text-xs font-semibold capitalize transition ${
                  range === r
                    ? 'bg-lime-accent text-deep-green'
                    : 'glass-card text-forest-green dark:text-sage-green'
                }`}
              >
                {r} Report
              </button>
            ))}
          </div>
          {error && <span className="text-xs text-red-400">{error}</span>}
        </div>

        {/* Summary KPIs */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'Logged Measurements', value: data?.summary.totalRecords ?? 0 },
            { label: 'Completed Care Tasks', value: data?.summary.completedCareTasks ?? 0 },
            { label: 'Active Schedules', value: data?.summary.activeSchedules ?? 0 },
            { label: 'AI Health Scans', value: data?.summary.aiReportsCount ?? 0 },
          ].map((k) => (
            <div key={k.label} className="glass-card rounded-3xl p-5">
              <p className="text-xs uppercase tracking-wider text-forest-green/70 dark:text-sage-green">
                {k.label}
              </p>
              <p className="font-heading text-3xl font-extrabold mt-1">{k.value}</p>
            </div>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Log Measurement Form */}
          <form
            onSubmit={handleAddRecord}
            className="lg:col-span-4 glass-card rounded-3xl p-6 space-y-4 h-fit"
          >
            <h2 className="font-heading text-lg font-bold flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-lime-accent" />
              Log Real Measurement
            </h2>

            <select
              value={form.refId}
              onChange={(e) => {
                const id = e.target.value;
                const found =
                  mode === 'home_garden'
                    ? plants.find((p) => p._id === id)?.name
                    : zones.find((z) => z._id === id)?.cropName;
                setForm((f) => ({ ...f, refId: id, targetName: found || f.targetName }));
              }}
              className="input-field"
            >
              <option value="">-- Select Registered {mode === 'home_garden' ? 'Plant' : 'Crop Zone'} --</option>
              {mode === 'home_garden'
                ? plants.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.name}
                    </option>
                  ))
                : zones.map((z) => (
                    <option key={z._id} value={z._id}>
                      {z.zoneName} - {z.cropName}
                    </option>
                  ))}
            </select>

            <input
              type="text"
              required
              placeholder="Plant or crop name"
              value={form.targetName}
              onChange={(e) => setForm((f) => ({ ...f, targetName: e.target.value }))}
              className="input-field"
            />

            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                min={0}
                step="0.5"
                placeholder="Height (cm)"
                value={form.heightCm}
                onChange={(e) => setForm((f) => ({ ...f, heightCm: e.target.value }))}
                className="input-field"
              />
              <input
                type="number"
                min={0}
                placeholder="Leaf count"
                value={form.leafCount}
                onChange={(e) => setForm((f) => ({ ...f, leafCount: e.target.value }))}
                className="input-field"
              />
              <input
                type="number"
                min={0}
                max={100}
                placeholder="Health (0-100)"
                value={form.healthScore}
                onChange={(e) => setForm((f) => ({ ...f, healthScore: e.target.value }))}
                className="input-field"
              />
              <input
                type="text"
                placeholder="Stage"
                value={form.stage}
                onChange={(e) => setForm((f) => ({ ...f, stage: e.target.value }))}
                className="input-field"
              />
            </div>

            <label className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-forest-green/25 dark:border-sage-green/25 py-2.5 text-xs cursor-pointer">
              <Upload className="h-4 w-4 text-lime-accent" />
              {uploading ? 'Uploading...' : form.photoUrl ? 'Progress Photo Ready' : 'Attach Progress Photo'}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handlePhotoUpload(e.target.files?.[0])}
              />
            </label>

            <button type="submit" className="btn-primary w-full text-sm">
              <Plus className="h-4 w-4" />
              Save Growth Record
            </button>
          </form>

          {/* Charts */}
          <div className="lg:col-span-8 space-y-6">
            <div className="glass-card rounded-3xl p-6 space-y-4">
              <h3 className="font-heading text-lg font-bold">Growth Height &amp; Health Trend</h3>
              {chartRecords.length > 0 ? (
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartRecords}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(168,195,160,0.18)" />
                      <XAxis dataKey="date" stroke="#A8C3A0" fontSize={11} />
                      <YAxis stroke="#A8C3A0" fontSize={11} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#0B2118',
                          borderRadius: '12px',
                          borderColor: 'rgba(182,227,136,0.3)',
                        }}
                      />
                      <Line type="monotone" dataKey="heightCm" name="Height (cm)" stroke="#B6E388" strokeWidth={2.5} />
                      <Line type="monotone" dataKey="healthScore" name="Health Score" stroke="#38BDF8" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <p className="text-sm text-forest-green/70 dark:text-sage-green">
                  Log your first plant measurement on the left to plot real growth trends.
                </p>
              )}
            </div>

            <div className="glass-card rounded-3xl p-6 space-y-4">
              <h3 className="font-heading text-lg font-bold">Watering &amp; Care Activity</h3>
              {data?.careActivitySeries && data.careActivitySeries.length > 0 ? (
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.careActivitySeries}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(168,195,160,0.18)" />
                      <XAxis dataKey="date" stroke="#A8C3A0" fontSize={11} />
                      <YAxis stroke="#A8C3A0" fontSize={11} allowDecimals={false} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#0B2118',
                          borderRadius: '12px',
                          borderColor: 'rgba(182,227,136,0.3)',
                        }}
                      />
                      <Bar dataKey="watering" name="Watering" fill="#38BDF8" radius={[6, 6, 0, 0]} />
                      <Bar dataKey="otherCare" name="Other Care" fill="#B6E388" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <p className="text-sm text-forest-green/70 dark:text-sage-green">
                  No completed care tasks in this {range} window yet.
                </p>
              )}
            </div>

            {/* Progress Photo Comparison */}
            <div className="glass-card rounded-3xl p-6 space-y-4">
              <h3 className="font-heading text-lg font-bold">Progress Photo Timeline</h3>
              {photoRecords.length === 0 ? (
                <p className="text-sm text-forest-green/70 dark:text-sage-green">
                  Attach progress photos when logging measurements to compare growth over time.
                </p>
              ) : (
                <div className="grid gap-4 sm:grid-cols-3">
                  {photoRecords.map((rec) => (
                    <div
                      key={rec._id}
                      className="rounded-2xl border border-forest-green/10 dark:border-sage-green/15 overflow-hidden bg-white/40 dark:bg-deep-green/50"
                    >
                      <img src={rec.photoUrl} alt={rec.targetName} className="h-36 w-full object-cover" />
                      <div className="p-3 flex items-center justify-between text-xs">
                        <div>
                          <p className="font-bold">{rec.targetName}</p>
                          <p className="text-forest-green/70 dark:text-sage-green">
                            {new Date(rec.recordedAt).toLocaleDateString()} &middot; {rec.heightCm ?? '-'}cm
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteRecord(rec._id)}
                          aria-label="Delete growth record"
                          className="text-red-500 p-1"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
};
