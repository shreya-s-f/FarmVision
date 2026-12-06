import React, { Suspense, lazy, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Droplets,
  Sun,
  Move,
  Sprout,
  Tractor,
  AlertTriangle,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { Navbar } from '../components/layout/Navbar';
import { WebGLErrorBoundary, isWebGLSupported } from '../components/common/WebGLErrorBoundary';
import { ExplorerFallback2D } from '../components/explorer/ExplorerFallback2D';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';
import { CropZone, Plant } from '../types';

const GardenScene3D = lazy(() => import('../components/explorer/GardenScene3D'));
const FarmScene3D = lazy(() => import('../components/explorer/FarmScene3D'));

const DEMO_PLANTS: Plant[] = [
  {
    _id: 'demo-1',
    gardenId: 'demo',
    name: 'Heritage Rose',
    category: 'flowers',
    locationLabel: 'Balcony East',
    potType: 'terracotta',
    potColor: '#B86B4B',
    healthStatus: 'healthy',
    growthStage: 'flowering',
    heightCm: 42,
    wateringFrequencyDays: 2,
    sunlightNeeds: 'Morning sun',
    position3D: { x: -1.6, y: 0, z: 0.4 },
  },
  {
    _id: 'demo-2',
    gardenId: 'demo',
    name: 'Sacred Tulsi',
    category: 'medicinal',
    locationLabel: 'Center Deck',
    potType: 'ceramic',
    potColor: '#D8D4C5',
    healthStatus: 'healthy',
    growthStage: 'mature',
    heightCm: 38,
    wateringFrequencyDays: 2,
    sunlightNeeds: 'Full sun',
    position3D: { x: 0, y: 0, z: -0.4 },
  },
  {
    _id: 'demo-3',
    gardenId: 'demo',
    name: 'Snake Plant',
    category: 'indoor',
    locationLabel: 'Shaded Corner',
    potType: 'ceramic',
    potColor: '#244A38',
    healthStatus: 'needs_attention',
    growthStage: 'vegetative',
    heightCm: 50,
    wateringFrequencyDays: 7,
    sunlightNeeds: 'Indirect light',
    position3D: { x: 1.6, y: 0, z: 0.4 },
  },
];

const DEMO_ZONES: CropZone[] = [
  {
    _id: 'demo-z1',
    farmId: 'demo',
    zoneName: 'Zone North-1',
    fieldLabel: 'Polyhouse A',
    cropName: 'Heirloom Tomato',
    cropCategory: 'vegetables',
    plantingDate: new Date().toISOString(),
    areaAcres: 1.2,
    growthStage: 'fruiting',
    healthStatus: 'healthy',
    position3D: { x: -2.6, z: 0 },
    inspections: [],
  },
  {
    _id: 'demo-z2',
    farmId: 'demo',
    zoneName: 'Zone East-2',
    fieldLabel: 'Open Plot B',
    cropName: 'Marigold',
    cropCategory: 'flowers',
    plantingDate: new Date().toISOString(),
    areaAcres: 0.8,
    growthStage: 'flowering',
    healthStatus: 'needs_attention',
    position3D: { x: 0.4, z: 0 },
    inspections: [],
  },
  {
    _id: 'demo-z3',
    farmId: 'demo',
    zoneName: 'Zone South-3',
    fieldLabel: 'Drip Block C',
    cropName: 'Sweet Pepper',
    cropCategory: 'vegetables',
    plantingDate: new Date().toISOString(),
    areaAcres: 1.5,
    growthStage: 'vegetative',
    healthStatus: 'healthy',
    position3D: { x: 3.2, z: 0 },
    inspections: [],
  },
];

export const Explorer3DPage: React.FC = () => {
  const { user } = useAuth();
  const [localMode, setLocalMode] = useState<'home_garden' | 'agriculture'>(
    user?.activeMode || 'home_garden'
  );
  const mode = user ? user.activeMode : localMode;

  const [plants, setPlants] = useState<Plant[]>([]);
  const [zones, setZones] = useState<CropZone[]>([]);
  const [selectedPlant, setSelectedPlant] = useState<Plant | null>(null);
  const [selectedZone, setSelectedZone] = useState<CropZone | null>(null);
  const [wateringId, setWateringId] = useState<string | null>(null);
  const [sunMode, setSunMode] = useState<'morning' | 'noon' | 'sunset'>('morning');
  const [statusNote, setStatusNote] = useState('');
  const webglReady = typeof window !== 'undefined' && isWebGLSupported();

  useEffect(() => {
    if (!user) {
      setPlants(DEMO_PLANTS);
      setZones(DEMO_ZONES);
      setSelectedPlant(DEMO_PLANTS[0]);
      setSelectedZone(DEMO_ZONES[0]);
      return;
    }

    let active = true;
    Promise.all([
      apiRequest<{ plants: Plant[] }>('/gardens/plants'),
      apiRequest<{ zones: CropZone[] }>('/farms/zones'),
    ])
      .then(([pRes, zRes]) => {
        if (!active) return;
        setPlants(pRes.plants);
        setZones(zRes.zones);
        setSelectedPlant(pRes.plants[0] || null);
        setSelectedZone(zRes.zones[0] || null);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [user]);

  const handleWaterPlant = async (plant: Plant) => {
    setWateringId(plant._id);
    setStatusNote(`Watering ${plant.name}...`);
    if (user && !plant._id.startsWith('demo-')) {
      try {
        await apiRequest(`/gardens/plants/${plant._id}`, {
          method: 'PUT',
          body: JSON.stringify({ lastWateredAt: new Date().toISOString() }),
        });
      } catch {
        // Ignore network failure while animation completes
      }
    }
    setTimeout(() => {
      setWateringId(null);
      setStatusNote(`Completed watering for ${plant.name}.`);
    }, 2400);
  };

  const handleNudgePosition = async (dx: number, dz: number) => {
    if (!selectedPlant) return;
    const nextPos = {
      x: Number((selectedPlant.position3D.x + dx).toFixed(2)),
      y: selectedPlant.position3D.y || 0,
      z: Number((selectedPlant.position3D.z + dz).toFixed(2)),
    };
    const updated = { ...selectedPlant, position3D: nextPos };
    setSelectedPlant(updated);
    setPlants((prev) => prev.map((p) => (p._id === updated._id ? updated : p)));

    if (user && !updated._id.startsWith('demo-')) {
      await apiRequest(`/gardens/plants/${updated._id}`, {
        method: 'PUT',
        body: JSON.stringify({ position3D: nextPos }),
      });
      setStatusNote(`Saved 3D placement for ${updated.name}.`);
    }
  };

  const content = (
    <div className="space-y-5">
      {!user && (
        <div className="glass-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 border-lime-accent/30">
          <div className="flex items-center gap-2.5 text-xs sm:text-sm">
            <Sparkles className="h-4 w-4 text-lime-accent shrink-0" />
            <span>
              Viewing interactive 3D sample data. Sign in or register to render and arrange your own
              registered flower pots and crop zones.
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setLocalMode((m) => (m === 'home_garden' ? 'agriculture' : 'home_garden'))
              }
              className="btn-secondary py-1.5 px-3 text-xs"
            >
              Preview {localMode === 'home_garden' ? 'Farm 3D' : 'Garden 3D'}
            </button>
            <Link to="/register" className="btn-primary py-1.5 px-3.5 text-xs">
              Create Your Garden
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {(['morning', 'noon', 'sunset'] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSunMode(s)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition ${
                sunMode === s
                  ? 'bg-lime-accent text-deep-green'
                  : 'glass-card text-forest-green dark:text-sage-green'
              }`}
            >
              <Sun className="h-3.5 w-3.5" />
              {s} Light
            </button>
          ))}
        </div>

        {statusNote && (
          <span className="rounded-full glass-pill px-3.5 py-1 text-xs font-medium text-forest-green dark:text-lime-accent">
            {statusNote}
          </span>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* 3D Canvas */}
        <div className="lg:col-span-8 xl:col-span-9 h-[500px] sm:h-[580px] lg:h-[calc(100vh-12rem)] rounded-3xl overflow-hidden border border-forest-green/15 dark:border-sage-green/20 shadow-glass bg-deep-green">
          <WebGLErrorBoundary
            fallback={
              <ExplorerFallback2D
                mode={mode}
                plants={plants}
                zones={zones}
                onSelectPlant={setSelectedPlant}
                onSelectZone={setSelectedZone}
              />
            }
          >
            {webglReady ? (
              <Suspense
                fallback={
                  <div className="h-full flex items-center justify-center text-sm text-sage-green">
                    Loading 3D environment...
                  </div>
                }
              >
                {mode === 'home_garden' ? (
                  <GardenScene3D
                    plants={plants}
                    selectedId={selectedPlant?._id || null}
                    onSelect={setSelectedPlant}
                    wateringId={wateringId}
                    sunMode={sunMode}
                  />
                ) : (
                  <FarmScene3D
                    zones={zones}
                    selectedId={selectedZone?._id || null}
                    onSelect={setSelectedZone}
                    sunMode={sunMode}
                  />
                )}
              </Suspense>
            ) : (
              <ExplorerFallback2D
                mode={mode}
                plants={plants}
                zones={zones}
                onSelectPlant={setSelectedPlant}
                onSelectZone={setSelectedZone}
              />
            )}
          </WebGLErrorBoundary>
        </div>

        {/* Right Inspection Panel */}
        <div className="lg:col-span-4 xl:col-span-3 space-y-4">
          {mode === 'home_garden' ? (
            selectedPlant ? (
              <div className="glass-card rounded-3xl p-6 space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-forest-green/70 dark:text-lime-accent">
                      Selected Flower Pot
                    </span>
                    <h2 className="font-heading text-2xl font-bold">{selectedPlant.name}</h2>
                    <p className="text-xs text-forest-green/75 dark:text-sage-green">
                      {selectedPlant.locationLabel} &middot; {selectedPlant.potType}
                    </p>
                  </div>
                  <Sprout className="h-6 w-6 text-lime-accent" />
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-2xl bg-forest-green/10 dark:bg-deep-green/60 p-3">
                    <p className="text-forest-green/70 dark:text-sage-green">Health</p>
                    <p className="font-bold capitalize mt-0.5">
                      {selectedPlant.healthStatus.replace('_', ' ')}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-forest-green/10 dark:bg-deep-green/60 p-3">
                    <p className="text-forest-green/70 dark:text-sage-green">Growth Stage</p>
                    <p className="font-bold capitalize mt-0.5">{selectedPlant.growthStage}</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleWaterPlant(selectedPlant)}
                  className="btn-primary w-full text-sm"
                >
                  <Droplets className="h-4 w-4" />
                  Trigger 3D Watering
                </button>

                <div className="space-y-2 border-t border-forest-green/10 dark:border-sage-green/15 pt-4">
                  <p className="flex items-center gap-1.5 text-xs font-semibold">
                    <Move className="h-3.5 w-3.5 text-lime-accent" />
                    Arrange Pot Position
                  </p>
                  <div className="grid grid-cols-4 gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => handleNudgePosition(-0.5, 0)}
                      className="btn-secondary py-1.5 px-2 text-xs"
                    >
                      Left
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNudgePosition(0.5, 0)}
                      className="btn-secondary py-1.5 px-2 text-xs"
                    >
                      Right
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNudgePosition(0, -0.5)}
                      className="btn-secondary py-1.5 px-2 text-xs"
                    >
                      Back
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNudgePosition(0, 0.5)}
                      className="btn-secondary py-1.5 px-2 text-xs"
                    >
                      Front
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="glass-card rounded-3xl p-6 text-center space-y-3">
                <p className="font-heading text-lg font-bold">No Plants in 3D Yet</p>
                <p className="text-xs text-forest-green/75 dark:text-sage-green">
                  Add plants in My Garden to render your live 3D flower pots here.
                </p>
                <Link to="/my-space" className="btn-primary py-2 px-4 text-xs">
                  Add Your First Plant
                </Link>
              </div>
            )
          ) : selectedZone ? (
            <div className="glass-card rounded-3xl p-6 space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-forest-green/70 dark:text-lime-accent">
                    Selected Crop Zone
                  </span>
                  <h2 className="font-heading text-2xl font-bold">{selectedZone.zoneName}</h2>
                  <p className="text-xs text-forest-green/75 dark:text-sage-green">
                    {selectedZone.cropName} &middot; {selectedZone.fieldLabel}
                  </p>
                </div>
                <Tractor className="h-6 w-6 text-lime-accent" />
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-2xl bg-forest-green/10 dark:bg-deep-green/60 p-3">
                  <p className="text-forest-green/70 dark:text-sage-green">Status</p>
                  <p className="font-bold capitalize mt-0.5">
                    {selectedZone.healthStatus.replace('_', ' ')}
                  </p>
                </div>
                <div className="rounded-2xl bg-forest-green/10 dark:bg-deep-green/60 p-3">
                  <p className="text-forest-green/70 dark:text-sage-green">Stage</p>
                  <p className="font-bold capitalize mt-0.5">
                    {selectedZone.growthStage.replace('_', ' ')}
                  </p>
                </div>
              </div>

              {selectedZone.healthStatus !== 'healthy' && (
                <div className="rounded-2xl border border-amber-500/35 bg-amber-500/10 p-3 flex items-start gap-2 text-xs text-amber-300">
                  <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>Zone flagged for attention. Run an AI scan or field inspection.</span>
                </div>
              )}

              <Link to="/my-space" className="btn-secondary w-full text-xs">
                Manage Crop Zone Details
              </Link>
            </div>
          ) : (
            <div className="glass-card rounded-3xl p-6 text-center space-y-3">
              <p className="font-heading text-lg font-bold">No Crop Zones in 3D Yet</p>
              <Link to="/my-space" className="btn-primary py-2 px-4 text-xs">
                Register Crop Zone
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  if (user) {
    return (
      <AppShell
        title="3D Garden & Farm Explorer"
        subtitle="Interactive Three.js twin synced with your registered plants and crop zones"
      >
        {content}
      </AppShell>
    );
  }

  return (
    <div className="min-h-screen w-full bg-cream dark:bg-dark-bg text-deep-green dark:text-cream">
      <Navbar />
      <main className="w-full px-4 py-6 sm:px-8 lg:px-12 xl:px-16">{content}</main>
    </div>
  );
};
