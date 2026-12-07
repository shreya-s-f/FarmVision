import React, { useCallback, useEffect, useState } from 'react';
import {
  Stethoscope,
  Upload,
  AlertTriangle,
  ShieldAlert,
  Trash2,
  Sparkles,
  CheckCircle2,
  RefreshCw,
  MessageSquare,
  Send,
  X,
} from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';
import { CropZone, Plant } from '../types';

interface PlantReport {
  _id: string;
  plantName: string;
  partAnalyzed: string;
  imageUrl: string;
  possibleIssue: string;
  confidenceNote: string;
  severity: 'low' | 'moderate' | 'high' | 'uncertain';
  possibleCauses: string[];
  suggestedActions: string[];
  uncertaintyDisclaimer: string;
  createdAt: string;
}

const SYMPTOM_TAGS = [
  'Yellowing leaves',
  'White powdery spots',
  'Brown crispy tips',
  'Wilting or drooping',
  'Dark leaf spots',
  'Visible insects',
];

export const PlantDoctorPage: React.FC = () => {
  const { user } = useAuth();
  const mode = user?.activeMode || 'home_garden';

  const [aiConfigured, setAiConfigured] = useState<boolean>(true);
  const [aiModel, setAiModel] = useState<string>('gemini-2.0-flash');
  const [checkingStatus, setCheckingStatus] = useState(false);

  const [plants, setPlants] = useState<Plant[]>([]);
  const [zones, setZones] = useState<CropZone[]>([]);
  const [selectedRefId, setSelectedRefId] = useState('');
  const [plantName, setPlantName] = useState('');
  const [partAnalyzed, setPartAnalyzed] = useState<
    'leaf' | 'flower' | 'stem' | 'whole_plant' | 'crop'
  >('leaf');
  const [notes, setNotes] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');

  const [latestReport, setLatestReport] = useState<PlantReport | null>(null);
  const [history, setHistory] = useState<PlantReport[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // AI Care Assistant Q&A
  const [question, setQuestion] = useState('');
  const [assistantAnswer, setAssistantAnswer] = useState('');
  const [asking, setAsking] = useState(false);

  const loadData = useCallback(async () => {
    setCheckingStatus(true);
    try {
      const [statusRes, histRes, listRes] = await Promise.all([
        apiRequest<{ configured: boolean; model?: string }>('/doctor/status'),
        apiRequest<{ reports: PlantReport[] }>(`/doctor/history?mode=${mode}`),
        mode === 'home_garden'
          ? apiRequest<{ plants: Plant[] }>('/gardens/plants')
          : apiRequest<{ zones: CropZone[] }>('/farms/zones'),
      ]);
      setAiConfigured(statusRes.configured);
      if (statusRes.model) setAiModel(statusRes.model);
      setHistory(histRes.reports);
      if ('plants' in listRes) {
        setPlants(listRes.plants);
      } else {
        setZones(listRes.zones);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load Plant Doctor data.');
    } finally {
      setCheckingStatus(false);
    }
  }, [mode]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSelectExisting = (id: string) => {
    setSelectedRefId(id);
    if (mode === 'home_garden') {
      const found = plants.find((p) => p._id === id);
      if (found) setPlantName(found.name);
    } else {
      const found = zones.find((z) => z._id === id);
      if (found) setPlantName(`${found.cropName} (${found.zoneName})`);
    }
  };

  const handleFileChange = (picked: File | undefined) => {
    if (!picked) return;
    setFile(picked);
    const reader = new FileReader();
    reader.onload = () => setPreviewUrl(String(reader.result || ''));
    reader.readAsDataURL(picked);
  };

  const toggleSymptomTag = (tag: string) => {
    setNotes((prev) => {
      if (prev.toLowerCase().includes(tag.toLowerCase())) return prev;
      return prev.trim() ? `${prev.trim()}, ${tag}` : tag;
    });
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!file) {
      setError('Please select a plant photograph to analyze.');
      return;
    }

    setSubmitting(true);
    try {
      const form = new FormData();
      form.append('image', file);
      form.append('plantName', plantName.trim() || 'Unnamed Plant');
      form.append('partAnalyzed', partAnalyzed);
      form.append('mode', mode);
      form.append('notes', notes);
      if (selectedRefId) {
        form.append(mode === 'home_garden' ? 'plantId' : 'cropZoneId', selectedRefId);
      }

      const res = await apiRequest<{ report: PlantReport }>('/doctor/analyze', {
        method: 'POST',
        body: form,
      });
      setLatestReport(res.report);
      setFile(null);
      setPreviewUrl('');
      setNotes('');
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Plant analysis failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAskAssistant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;
    setError('');
    setAsking(true);
    try {
      const res = await apiRequest<{ answer: string }>('/doctor/ask', {
        method: 'POST',
        body: JSON.stringify({
          question: question.trim(),
          plantContext: plantName.trim() || undefined,
        }),
      });
      setAssistantAnswer(res.answer);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach AI care assistant.');
    } finally {
      setAsking(false);
    }
  };

  const handleDeleteReport = async (id: string) => {
    try {
      await apiRequest(`/doctor/${id}`, { method: 'DELETE' });
      if (latestReport?._id === id) setLatestReport(null);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete report.');
    }
  };

  return (
    <AppShell
      title="AI Plant Doctor"
      subtitle="Upload leaf, flower, stem, or crop photos and consult the Gemini plant-care assistant"
    >
      <div className="space-y-6">
        {/* Gemini Connection Status Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 glass-card rounded-2xl px-4 py-3">
          <div className="flex items-center gap-2.5 text-xs sm:text-sm">
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                aiConfigured ? 'bg-emerald-500' : 'bg-amber-500'
              }`}
            />
            <span className="font-semibold">
              {aiConfigured
                ? `Google Gemini API Connected (${aiModel})`
                : 'Google Gemini API Key Required in server/.env'}
            </span>
          </div>
          <button
            type="button"
            onClick={() => loadData()}
            disabled={checkingStatus}
            className="btn-secondary py-1.5 px-3 text-xs"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${checkingStatus ? 'animate-spin' : ''}`} />
            Re-check Status
          </button>
        </div>

        {!aiConfigured && (
          <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-5 space-y-2 text-xs sm:text-sm text-amber-900 dark:text-amber-200">
            <div className="flex items-center gap-2 font-bold">
              <AlertTriangle className="h-5 w-5 shrink-0" />
              <span>How to Enable Live Google Gemini Plant Analysis</span>
            </div>
            <ol className="list-decimal pl-5 space-y-1">
              <li>
                Create a free API key in{' '}
                <a
                  href="https://aistudio.google.com/apikey"
                  target="_blank"
                  rel="noreferrer"
                  className="underline font-semibold"
                >
                  Google AI Studio
                </a>
                .
              </li>
              <li>
                Open <code>server/.env</code> and set <code>GEMINI_API_KEY=your_api_key_here</code>{' '}
                (using <code>GEMINI_MODEL=gemini-2.0-flash</code>).
              </li>
              <li>
                Save <code>server/.env</code> (or restart the server) and click{' '}
                <strong>Re-check Status</strong> above.
              </li>
            </ol>
          </div>
        )}

        <div className="rounded-2xl border border-forest-green/15 dark:border-sage-green/20 bg-forest-green/5 dark:bg-deep-green/50 p-4 flex items-start gap-3 text-xs text-forest-green/85 dark:text-sage-green">
          <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-forest-green dark:text-lime-accent" />
          <span>
            Advisory Disclaimer: AI observations highlight possible patterns from your photo—they
            are not confirmed diagnoses. For severe or spreading crop disease, verify with a
            qualified horticulturist or agronomist.
          </span>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-center justify-between gap-2 rounded-2xl border border-red-500/35 bg-red-500/10 p-4 text-xs sm:text-sm text-red-700 dark:text-red-300"
          >
            <span>{error}</span>
            <button type="button" onClick={() => setError('')} aria-label="Dismiss error">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left Column: Image Analysis + AI Care Assistant */}
          <div className="lg:col-span-5 space-y-6">
            <form onSubmit={handleAnalyze} className="glass-card rounded-3xl p-6 space-y-4">
              <h2 className="font-heading text-lg font-bold flex items-center gap-2">
                <Stethoscope className="h-5 w-5 text-forest-green dark:text-lime-accent" />
                New Plant Photo Inspection
              </h2>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider">
                  Select Existing {mode === 'home_garden' ? 'Plant' : 'Crop Zone'} (Optional)
                </label>
                <select
                  value={selectedRefId}
                  onChange={(e) => handleSelectExisting(e.target.value)}
                  className="input-field"
                >
                  <option value="">-- Custom / Unlisted Plant --</option>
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
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="text-xs font-semibold uppercase tracking-wider">Plant Name</label>
                  <input
                    type="text"
                    required
                    value={plantName}
                    onChange={(e) => setPlantName(e.target.value)}
                    placeholder="e.g. Crimson Rose"
                    className="input-field"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold uppercase tracking-wider">
                    Part Photographed
                  </label>
                  <select
                    value={partAnalyzed}
                    onChange={(e) => setPartAnalyzed(e.target.value as typeof partAnalyzed)}
                    className="input-field"
                  >
                    <option value="leaf">Leaf</option>
                    <option value="flower">Flower</option>
                    <option value="stem">Stem</option>
                    <option value="whole_plant">Entire Plant</option>
                    <option value="crop">Crop Canopy</option>
                  </select>
                </div>
              </div>

              {/* Quick Symptom Tags */}
              <div className="flex flex-wrap gap-1.5">
                {SYMPTOM_TAGS.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleSymptomTag(tag)}
                    className="rounded-full bg-emerald-500/10 dark:bg-lime-accent/15 px-2.5 py-1 text-[11px] font-medium hover:bg-lime-accent/35 transition"
                  >
                    + {tag}
                  </button>
                ))}
              </div>

              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Optional symptoms (e.g. yellowing lower leaves, white spots)"
                className="input-field"
              />

              <label className="block rounded-2xl border-2 border-dashed border-forest-green/25 dark:border-sage-green/25 p-5 text-center cursor-pointer hover:border-lime-accent transition">
                {previewUrl ? (
                  <div className="space-y-2">
                    <img
                      src={previewUrl}
                      alt="Plant preview"
                      className="mx-auto max-h-48 rounded-xl object-contain"
                    />
                    <span className="inline-block text-[11px] font-semibold text-forest-green dark:text-lime-accent">
                      Click to replace photo
                    </span>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Upload className="h-7 w-7 mx-auto text-forest-green dark:text-lime-accent" />
                    <p className="text-xs font-semibold text-center">
                      Click to upload clear plant photo
                    </p>
                    <p className="text-[11px] text-center text-forest-green/65 dark:text-sage-green/75">
                      JPEG, PNG or WebP up to 5 MB
                    </p>
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleFileChange(e.target.files?.[0])}
                />
              </label>

              <button type="submit" disabled={submitting} className="btn-primary w-full text-sm">
                <Sparkles className="h-4 w-4" />
                {submitting ? 'Analyzing Photo...' : 'Analyze with AI Plant Doctor'}
              </button>
            </form>

            {/* AI Plant-Care Assistant Q&A */}
            <form onSubmit={handleAskAssistant} className="glass-card rounded-3xl p-6 space-y-3">
              <h2 className="font-heading text-lg font-bold flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-forest-green dark:text-lime-accent" />
                AI Plant-Care Assistant
              </h2>
              <p className="text-xs text-forest-green/75 dark:text-sage-green">
                Ask Gemini for personalized watering, soil, pruning, or organic care tips.
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="e.g. Why are Monstera leaf tips turning brown?"
                  className="input-field flex-1"
                />
                <button type="submit" disabled={asking} className="btn-primary px-4 py-2 text-xs">
                  <Send className="h-3.5 w-3.5" />
                  {asking ? 'Asking...' : 'Ask'}
                </button>
              </div>
              {assistantAnswer && (
                <div className="rounded-2xl bg-emerald-500/10 dark:bg-deep-green/60 border border-emerald-700/15 p-4 text-xs leading-relaxed whitespace-pre-line">
                  {assistantAnswer}
                </div>
              )}
            </form>
          </div>

          {/* Latest Result + History */}
          <div className="lg:col-span-7 space-y-6">
            {latestReport && (
              <div className="glass-card rounded-3xl p-6 space-y-4 border-lime-accent/35">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-forest-green dark:text-lime-accent">
                      Latest Advisory Report
                    </span>
                    <h3 className="font-heading text-2xl font-bold">{latestReport.plantName}</h3>
                    <p className="text-xs text-left text-forest-green/70 dark:text-sage-green">
                      {latestReport.partAnalyzed} &middot; {latestReport.confidenceNote}
                    </p>
                  </div>
                  <span className="rounded-full bg-amber-500/20 px-3 py-1 text-xs font-bold capitalize text-amber-600 dark:text-amber-400">
                    {latestReport.severity} severity
                  </span>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <img
                    src={latestReport.imageUrl}
                    alt={latestReport.plantName}
                    className="h-36 w-full rounded-2xl object-cover"
                  />
                  <div className="sm:col-span-2 space-y-3 text-xs">
                    <div>
                      <p className="font-bold uppercase tracking-wider text-left text-forest-green/70 dark:text-sage-green">
                        Possible Observation
                      </p>
                      <p className="text-sm font-semibold text-left mt-0.5">
                        {latestReport.possibleIssue}
                      </p>
                    </div>
                    {latestReport.possibleCauses?.length > 0 && (
                      <div>
                        <p className="font-bold uppercase tracking-wider text-left text-forest-green/70 dark:text-sage-green">
                          Possible Causes
                        </p>
                        <ul className="list-disc pl-4 mt-1 space-y-0.5">
                          {latestReport.possibleCauses.map((c, idx) => (
                            <li key={idx}>{c}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {latestReport.suggestedActions?.length > 0 && (
                      <div>
                        <p className="font-bold uppercase tracking-wider text-left text-forest-green/70 dark:text-sage-green">
                          Suggested Next Steps
                        </p>
                        <ul className="mt-1 space-y-1">
                          {latestReport.suggestedActions.map((a, idx) => (
                            <li key={idx} className="flex items-start gap-1.5">
                              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 mt-0.5 text-forest-green dark:text-lime-accent" />
                              <span>{a}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>

                <p className="text-[11px] text-forest-green/70 dark:text-sage-green border-t border-forest-green/10 dark:border-sage-green/15 pt-3">
                  {latestReport.uncertaintyDisclaimer}
                </p>
              </div>
            )}

            <div className="glass-card rounded-3xl p-6 space-y-4">
              <h2 className="font-heading text-lg font-bold">
                Previous Health Reports ({history.length})
              </h2>
              {history.length === 0 ? (
                <p className="text-sm text-forest-green/75 dark:text-sage-green">
                  No plant health reports saved yet. Upload a clear photo on the left to generate
                  your first inspection.
                </p>
              ) : (
                <div className="space-y-3">
                  {history.map((r) => (
                    <div
                      key={r._id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-forest-green/10 dark:border-sage-green/15 bg-white/40 dark:bg-deep-green/50 p-3.5"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={r.imageUrl}
                          alt={r.plantName}
                          className="h-12 w-12 rounded-xl object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-heading text-sm font-bold text-left truncate">
                            {r.plantName}
                          </p>
                          <p className="text-xs text-left text-forest-green/75 dark:text-sage-green truncate">
                            {r.possibleIssue}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setLatestReport(r)}
                          className="btn-secondary py-1 px-3 text-xs"
                        >
                          View
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteReport(r._id)}
                          aria-label={`Delete report ${r.plantName}`}
                          className="rounded-lg p-1.5 text-red-500 hover:bg-red-500/10"
                        >
                          <Trash2 className="h-4 w-4" />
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
