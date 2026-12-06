import React, { useCallback, useEffect, useState } from 'react';
import {
  CalendarCheck2,
  CheckCircle2,
  Plus,
  Trash2,
  Clock,
  AlertTriangle,
  Droplets,
} from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';
import { CropZone, Plant } from '../types';

interface CareSchedule {
  _id: string;
  targetName: string;
  taskType: 'watering' | 'fertilizing' | 'sunlight' | 'pruning' | 'repotting' | 'pest_check';
  title: string;
  frequencyDays: number;
  nextDueDate: string;
  isOverdue: boolean;
  isDueToday: boolean;
  notes?: string;
}

interface CareLog {
  _id: string;
  targetName: string;
  taskType: string;
  completedAt: string;
  notes?: string;
}

export const CarePlannerPage: React.FC = () => {
  const { user } = useAuth();
  const mode = user?.activeMode || 'home_garden';

  const [schedules, setSchedules] = useState<CareSchedule[]>([]);
  const [logs, setLogs] = useState<CareLog[]>([]);
  const [plants, setPlants] = useState<Plant[]>([]);
  const [zones, setZones] = useState<CropZone[]>([]);
  const [viewTab, setViewTab] = useState<'tasks' | 'calendar' | 'history'>('tasks');

  const [form, setForm] = useState({
    refId: '',
    targetName: '',
    taskType: 'watering' as CareSchedule['taskType'],
    title: '',
    frequencyDays: 2,
    nextDueDate: new Date().toISOString().slice(0, 10),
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

  const handleSelectEntity = (id: string) => {
    const found =
      mode === 'home_garden'
        ? plants.find((p) => p._id === id)?.name
        : zones.find((z) => z._id === id)?.cropName;
    setForm((prev) => ({
      ...prev,
      refId: id,
      targetName: found || prev.targetName,
      title: found ? `${prev.taskType} for ${found}` : prev.title,
    }));
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await apiRequest('/care/schedules', {
        method: 'POST',
        body: JSON.stringify({
          mode,
          plantId: mode === 'home_garden' && form.refId ? form.refId : null,
          cropZoneId: mode === 'agriculture' && form.refId ? form.refId : null,
          targetName: form.targetName,
          taskType: form.taskType,
          title: form.title,
          frequencyDays: form.frequencyDays,
          nextDueDate: form.nextDueDate,
          notes: form.notes,
        }),
      });
      setForm((prev) => ({ ...prev, title: '', notes: '' }));
      setMessage('Care reminder created.');
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create reminder.');
    }
  };

  const handleComplete = async (id: string) => {
    try {
      await apiRequest(`/care/schedules/${id}/complete`, { method: 'POST', body: JSON.stringify({}) });
      setMessage('Task marked complete and next cycle scheduled.');
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to complete task.');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await apiRequest(`/care/schedules/${id}`, { method: 'DELETE' });
      setMessage('Reminder deleted.');
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete reminder.');
    }
  };

  // Next 7 days calendar buckets
  const next7Days = Array.from({ length: 7 }).map((_, idx) => {
    const d = new Date();
    d.setDate(d.getDate() + idx);
    const key = d.toISOString().slice(0, 10);
    const dayTasks = schedules.filter((s) => s.nextDueDate.slice(0, 10) === key);
    return {
      key,
      label: d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
      tasks: dayTasks,
    };
  });

  return (
    <AppShell
      title="Smart Care Planner"
      subtitle="Watering, fertilizing, sunlight, pruning, and repotting schedules"
    >
      <div className="space-y-6">
        {message && (
          <div className="rounded-2xl border border-lime-accent/40 bg-lime-accent/15 p-3.5 text-xs font-medium text-forest-green dark:text-lime-accent">
            {message}
          </div>
        )}
        {error && (
          <div className="rounded-2xl border border-red-500/35 bg-red-500/10 p-3.5 text-xs text-red-700 dark:text-red-300">
            {error}
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {(['tasks', 'calendar', 'history'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setViewTab(tab)}
              className={`rounded-full px-4 py-2 text-xs font-semibold capitalize transition ${
                viewTab === tab
                  ? 'bg-lime-accent text-deep-green'
                  : 'glass-card text-forest-green dark:text-sage-green'
              }`}
            >
              {tab === 'tasks' ? 'Active Tasks' : tab === 'calendar' ? '7-Day Care Calendar' : 'Care History'}
            </button>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleCreate}
            className="lg:col-span-4 glass-card rounded-3xl p-6 space-y-4 h-fit"
          >
            <h2 className="font-heading text-lg font-bold flex items-center gap-2">
              <CalendarCheck2 className="h-5 w-5 text-lime-accent" />
              New Care Reminder
            </h2>

            <select
              value={form.refId}
              onChange={(e) => handleSelectEntity(e.target.value)}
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

            <select
              value={form.taskType}
              onChange={(e) =>
                setForm((f) => ({ ...f, taskType: e.target.value as CareSchedule['taskType'] }))
              }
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
                  max={180}
                  value={form.frequencyDays}
                  onChange={(e) => setForm((f) => ({ ...f, frequencyDays: Number(e.target.value) }))}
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

            <button type="submit" className="btn-primary w-full text-sm">
              <Plus className="h-4 w-4" />
              Save Reminder
            </button>
          </form>

          <div className="lg:col-span-8 space-y-4">
            {viewTab === 'tasks' && (
              <>
                {schedules.length === 0 ? (
                  <div className="glass-card rounded-3xl p-10 text-center text-sm text-forest-green/75 dark:text-sage-green">
                    No active care reminders yet. Add a plant or create a reminder on the left.
                  </div>
                ) : (
                  schedules.map((s) => (
                    <div
                      key={s._id}
                      className="glass-card rounded-3xl p-5 flex flex-wrap items-center justify-between gap-4"
                    >
                      <div className="flex items-start gap-3">
                        <div className="mt-0.5 flex h-10 w-10 items-center justify-center rounded-2xl bg-lime-accent/20 text-forest-green dark:text-lime-accent">
                          <Droplets className="h-5 w-5" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-heading font-bold">{s.title}</h3>
                            {s.isOverdue && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-red-500/20 px-2 py-0.5 text-[10px] font-bold text-red-400">
                                <AlertTriangle className="h-3 w-3" />
                                Overdue
                              </span>
                            )}
                            {!s.isOverdue && s.isDueToday && (
                              <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-400">
                                Due Today
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-forest-green/75 dark:text-sage-green">
                            {s.targetName} &middot; Every {s.frequencyDays} days &middot; Next:{' '}
                            {new Date(s.nextDueDate).toLocaleDateString()}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleComplete(s._id)}
                          className="btn-primary py-2 px-4 text-xs"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Complete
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
                    <p className="font-heading text-sm font-bold text-lime-accent">{day.label}</p>
                    {day.tasks.length === 0 ? (
                      <p className="text-xs text-forest-green/60 dark:text-sage-green/70">
                        No scheduled tasks
                      </p>
                    ) : (
                      <ul className="space-y-1.5 text-xs">
                        {day.tasks.map((t) => (
                          <li key={t._id} className="flex items-center justify-between">
                            <span>{t.title}</span>
                            <span className="capitalize text-sage-green">{t.taskType}</span>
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
                          <Clock className="h-4 w-4 text-lime-accent" />
                          <span>
                            <strong>{l.targetName}</strong> &mdash; {l.taskType}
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
