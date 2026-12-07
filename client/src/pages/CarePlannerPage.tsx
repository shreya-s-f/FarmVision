import React, { useCallback, useEffect, useState } from 'react';
import {
  CalendarCheck2,
  CheckCircle2,
  Plus,
  Trash2,
  Clock,
  AlertTriangle,
  Droplets,
  Edit3,
  RefreshCw,
  X,
} from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';
import { CropZone, Plant } from '../types';

interface CareSchedule {
  _id: string;
  plantId?: string | null;
  cropZoneId?: string | null;
  targetName: string;
  taskType: 'watering' | 'fertilizing' | 'sunlight' | 'pruning' | 'repotting' | 'pest_check';
  title: string;
  frequencyDays: number;
  nextDueDate: string;
  isOverdue: boolean;
  isDueToday: boolean;
  isDueThisWeek?: boolean;
  notes?: string;
}

interface CareLog {
  _id: string;
  targetName: string;
  taskType: string;
  completedAt: string;
  notes?: string;
}

function toLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const CARE_PRESETS: Array<{ label: string; taskType: CareSchedule['taskType']; frequencyDays: number }> = [
  { label: 'Water (2d)', taskType: 'watering', frequencyDays: 2 },
  { label: 'Fertilize (14d)', taskType: 'fertilizing', frequencyDays: 14 },
  { label: 'Prune (30d)', taskType: 'pruning', frequencyDays: 30 },
  { label: 'Sunlight Check (7d)', taskType: 'sunlight', frequencyDays: 7 },
  { label: 'Repot (180d)', taskType: 'repotting', frequencyDays: 180 },
];

export const CarePlannerPage: React.FC = () => {
  const { user } = useAuth();
  const mode = user?.activeMode || 'home_garden';

  const [schedules, setSchedules] = useState<CareSchedule[]>([]);
  const [logs, setLogs] = useState<CareLog[]>([]);
  const [plants, setPlants] = useState<Plant[]>([]);
  const [zones, setZones] = useState<CropZone[]>([]);
  const [viewTab, setViewTab] = useState<'all' | 'daily' | 'weekly' | 'calendar' | 'history'>('all');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [completingId, setCompletingId] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);

  const [form, setForm] = useState({
    refId: '',
    targetName: '',
    taskType: 'watering' as CareSchedule['taskType'],
    title: '',
    frequencyDays: 2,
    nextDueDate: toLocalDateKey(new Date()),
    notes: '',
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    try {
      const [careRes, entitiesRes] = await Promise.all([
        apiRequest<{ schedules: CareSchedule[]; logs: CareLog[] }>(`/care/schedules?mode=${mode}`),
        mode === 'home_garden'
          ? apiRequest<{ plants: Plant[] }>('/gardens/plants')
          : apiRequest<{ zones: CropZone[] }>('/farms/zones'),
      ]);
      setSchedules(careRes.schedules);
      setLogs(careRes.logs);
      if ('plants' in entitiesRes) setPlants(entitiesRes.plants);
      else setZones(entitiesRes.zones);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load care schedules.');
    }
  }, [mode]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const formatAutoTitle = (taskType: CareSchedule['taskType'], target: string) => {
    const labelMap: Record<CareSchedule['taskType'], string> = {
      watering: 'Water',
      fertilizing: 'Fertilize',
      sunlight: 'Check sunlight for',
      pruning: 'Prune',
      repotting: 'Repot',
      pest_check: 'Inspect pests on',
    };
    return target ? `${labelMap[taskType]} ${target}` : '';
  };

  const handleSelectEntity = (id: string) => {
    const found =
      mode === 'home_garden'
        ? plants.find((p) => p._id === id)?.name
        : zones.find((z) => z._id === id)?.cropName;
    setForm((prev) => ({
      ...prev,
      refId: id,
      targetName: found || prev.targetName,
      title: found ? formatAutoTitle(prev.taskType, found) : prev.title,
    }));
  };

  const handleTaskTypeChange = (nextType: CareSchedule['taskType']) => {
    setForm((prev) => ({
      ...prev,
      taskType: nextType,
      title: prev.targetName ? formatAutoTitle(nextType, prev.targetName) : prev.title,
    }));
  };

  const resetForm = () => {
    setEditingId(null);
    setForm({
      refId: '',
      targetName: '',
      taskType: 'watering',
      title: '',
      frequencyDays: 2,
      nextDueDate: toLocalDateKey(new Date()),
      notes: '',
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const payload = {
        mode,
        plantId: mode === 'home_garden' && form.refId ? form.refId : null,
        cropZoneId: mode === 'agriculture' && form.refId ? form.refId : null,
        targetName: form.targetName.trim(),
        taskType: form.taskType,
        title: form.title.trim() || formatAutoTitle(form.taskType, form.targetName.trim()),
        frequencyDays: Math.max(1, Number(form.frequencyDays) || 2),
        nextDueDate: form.nextDueDate,
        notes: form.notes,
      };

      if (editingId) {
        await apiRequest(`/care/schedules/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        setMessage('Care reminder updated.');
      } else {
        await apiRequest('/care/schedules', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        setMessage('Care reminder created.');
      }
      resetForm();
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save reminder.');
    }
  };

  const handleComplete = async (id: string) => {
    setCompletingId(id);
    setError('');
    try {
      await apiRequest(`/care/schedules/${id}/complete`, {
        method: 'POST',
        body: JSON.stringify({}),
      });
      setMessage('Task completed and next cycle scheduled.');
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to complete task.');
    } finally {
      setCompletingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await apiRequest(`/care/schedules/${id}`, { method: 'DELETE' });
      if (editingId === id) resetForm();
      setMessage('Reminder deleted.');
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete reminder.');
    }
  };

  const handleSyncPlants = async () => {
    setSyncing(true);
    setError('');
    try {
      const res = await apiRequest<{ createdCount: number }>('/care/sync-plants', {
        method: 'POST',
        body: JSON.stringify({ mode }),
      });
      setMessage(
        res.createdCount > 0
          ? `Created ${res.createdCount} watering schedule(s) for existing plants.`
          : 'All registered plants already have active schedules.'
      );
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sync schedules.');
    } finally {
      setSyncing(false);
    }
  };

  // Next 7 days calendar buckets using local timezone date keys
  const next7Days = Array.from({ length: 7 }).map((_, idx) => {
    const d = new Date();
    d.setDate(d.getDate() + idx);
    const key = toLocalDateKey(d);
    const dayTasks = schedules.filter((s) => toLocalDateKey(new Date(s.nextDueDate)) === key);
    return {
      key,
      label: d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
      tasks: dayTasks,
    };
  });

  const filteredSchedules = schedules.filter((s) => {
    if (viewTab === 'daily') return s.isOverdue || s.isDueToday;
    if (viewTab === 'weekly') return Boolean(s.isDueThisWeek);
    return true;
  });

  return (
    <AppShell
      title="Smart Care Planner"
      subtitle="Watering, fertilizing, sunlight, pruning, and repotting schedules"
    >
      <div className="space-y-6">
        {message && (
          <div className="flex items-center justify-between gap-2 rounded-2xl border border-emerald-600/35 bg-emerald-500/15 p-3.5 text-xs font-medium text-forest-green dark:text-lime-accent">
            <span>{message}</span>
            <button type="button" onClick={() => setMessage('')} aria-label="Dismiss message">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
        {error && (
          <div className="flex items-center justify-between gap-2 rounded-2xl border border-red-500/35 bg-red-500/10 p-3.5 text-xs text-red-700 dark:text-red-300">
            <span>{error}</span>
            <button type="button" onClick={() => setError('')} aria-label="Dismiss error">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {(
              [
                ['all', 'All Active'],
                ['daily', 'Daily / Due Today'],
                ['weekly', 'This Week'],
                ['calendar', '7-Day Calendar'],
                ['history', 'Care History'],
              ] as const
            ).map(([tab, label]) => (
              <button
                key={tab}
                type="button"
                onClick={() => setViewTab(tab)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                  viewTab === tab
                    ? 'bg-forest-green text-white dark:bg-lime-accent dark:text-deep-green'
                    : 'glass-card text-forest-green dark:text-sage-green'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleSyncPlants}
            disabled={syncing}
            className="btn-secondary py-2 px-4 text-xs"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`} />
            Sync Plant Schedules
          </button>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-4 glass-card rounded-3xl p-6 space-y-4 h-fit"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-lg font-bold flex items-center gap-2">
                <CalendarCheck2 className="h-5 w-5 text-forest-green dark:text-lime-accent" />
                {editingId ? 'Edit Care Reminder' : 'New Care Reminder'}
              </h2>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="text-xs font-semibold text-amber-600 underline"
                >
                  Cancel
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {CARE_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      taskType: preset.taskType,
                      frequencyDays: preset.frequencyDays,
                      title: prev.targetName
                        ? formatAutoTitle(preset.taskType, prev.targetName)
                        : prev.title,
                    }))
                  }
                  className="rounded-full bg-emerald-500/10 dark:bg-lime-accent/15 px-2.5 py-1 text-[11px] font-medium hover:bg-lime-accent/35 transition"
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <select
              value={form.refId}
              onChange={(e) => handleSelectEntity(e.target.value)}
              className="input-field"
            >
              <option value="">
                -- Select Registered {mode === 'home_garden' ? 'Plant' : 'Crop Zone'} --
              </option>
              {mode === 'home_garden'
                ? plants.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.name} ({p.locationLabel})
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

            <select
              value={form.taskType}
              onChange={(e) => handleTaskTypeChange(e.target.value as CareSchedule['taskType'])}
              className="input-field"
            >
              <option value="watering">Watering</option>
              <option value="fertilizing">Fertilizing</option>
              <option value="sunlight">Sunlight Rotation</option>
              <option value="pruning">Pruning</option>
              <option value="repotting">Repotting</option>
              <option value="pest_check">Pest Inspection</option>
            </select>

            <input
              type="text"
              required
              placeholder="Reminder title"
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              className="input-field"
            />

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-semibold uppercase">Every (Days)</label>
                <input
                  type="number"
                  min={1}
                  max={365}
                  value={form.frequencyDays}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, frequencyDays: Number(e.target.value) }))
                  }
                  className="input-field mt-1"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold uppercase">Next Due</label>
                <input
                  type="date"
                  value={form.nextDueDate}
                  onChange={(e) => setForm((f) => ({ ...f, nextDueDate: e.target.value }))}
                  className="input-field mt-1"
                />
              </div>
            </div>

            <textarea
              rows={2}
              placeholder="Optional notes (e.g. 250ml morning soak)"
              value={form.notes}
              onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
              className="input-field"
            />

            <button type="submit" className="btn-primary w-full text-sm">
              <Plus className="h-4 w-4" />
              {editingId ? 'Update Reminder' : 'Save Reminder'}
            </button>
          </form>

          <div className="lg:col-span-8 space-y-4">
            {(viewTab === 'all' || viewTab === 'daily' || viewTab === 'weekly') && (
              <>
                {filteredSchedules.length === 0 ? (
                  <div className="glass-card rounded-3xl p-10 text-center space-y-2">
                    <p className="font-heading text-lg font-bold text-center">
                      No care reminders in this view
                    </p>
                    <p className="text-xs text-center text-forest-green/75 dark:text-sage-green">
                      Create a reminder on the left or click &ldquo;Sync Plant Schedules&rdquo; to
                      auto-generate reminders for your registered plants.
                    </p>
                  </div>
                ) : (
                  filteredSchedules.map((s) => (
                    <div
                      key={s._id}
                      className="glass-card rounded-3xl p-5 flex flex-wrap items-center justify-between gap-4"
                    >
                      <div className="flex items-start gap-3">
                        <div className="mt-0.5 flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-500/15 dark:bg-lime-accent/20 text-forest-green dark:text-lime-accent">
                          <Droplets className="h-5 w-5" />
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-heading font-bold">{s.title}</h3>
                            {s.isOverdue && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-red-500/20 px-2 py-0.5 text-[10px] font-bold text-red-500">
                                <AlertTriangle className="h-3 w-3" />
                                Overdue
                              </span>
                            )}
                            {!s.isOverdue && s.isDueToday && (
                              <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-600 dark:text-amber-400">
                                Due Today
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-left text-forest-green/75 dark:text-sage-green">
                            {s.targetName} &middot; {s.taskType.replace('_', ' ')} &middot; Every{' '}
                            {s.frequencyDays} days &middot; Next:{' '}
                            {new Date(s.nextDueDate).toLocaleDateString()}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={completingId === s._id}
                          onClick={() => handleComplete(s._id)}
                          className="btn-primary py-2 px-4 text-xs"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {completingId === s._id ? 'Completing...' : 'Complete'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(s._id);
                            setForm({
                              refId: s.plantId || s.cropZoneId || '',
                              targetName: s.targetName,
                              taskType: s.taskType,
                              title: s.title,
                              frequencyDays: s.frequencyDays,
                              nextDueDate: toLocalDateKey(new Date(s.nextDueDate)),
                              notes: s.notes || '',
                            });
                          }}
                          aria-label={`Edit ${s.title}`}
                          className="rounded-xl p-2 hover:bg-forest-green/10"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(s._id)}
                          aria-label={`Delete ${s.title}`}
                          className="rounded-xl p-2 text-red-500 hover:bg-red-500/10"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </>
            )}

            {viewTab === 'calendar' && (
              <div className="grid gap-3 sm:grid-cols-2">
                {next7Days.map((day) => (
                  <div key={day.key} className="glass-card rounded-2xl p-4 space-y-2">
                    <p className="font-heading text-sm font-bold text-left text-forest-green dark:text-lime-accent">
                      {day.label}
                    </p>
                    {day.tasks.length === 0 ? (
                      <p className="text-xs text-left text-forest-green/60 dark:text-sage-green/70">
                        No scheduled tasks
                      </p>
                    ) : (
                      <ul className="space-y-1.5 text-xs">
                        {day.tasks.map((t) => (
                          <li key={t._id} className="flex items-center justify-between gap-2">
                            <span className="font-medium">{t.title}</span>
                            <button
                              type="button"
                              onClick={() => handleComplete(t._id)}
                              className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-forest-green dark:text-lime-accent"
                            >
                              Done
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            )}

            {viewTab === 'history' && (
              <div className="glass-card rounded-3xl p-6 space-y-3">
                <h3 className="font-heading text-lg font-bold">Completed Care Logs</h3>
                {logs.length === 0 ? (
                  <p className="text-sm text-forest-green/75 dark:text-sage-green">
                    Complete a scheduled task to record care history.
                  </p>
                ) : (
                  <ul className="space-y-2.5">
                    {logs.map((l) => (
                      <li
                        key={l._id}
                        className="flex items-center justify-between rounded-2xl bg-white/40 dark:bg-deep-green/50 px-4 py-3 text-xs"
                      >
                        <div className="flex items-center gap-2.5">
                          <Clock className="h-4 w-4 text-forest-green dark:text-lime-accent" />
                          <span>
                            <strong>{l.targetName}</strong> &mdash; {l.taskType.replace('_', ' ')}
                          </span>
                        </div>
                        <span className="text-forest-green/70 dark:text-sage-green">
                          {new Date(l.completedAt).toLocaleString()}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
};
