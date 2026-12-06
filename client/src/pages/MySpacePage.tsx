import React, { useCallback, useEffect, useState } from 'react';
import {
  Plus,
  Sprout,
  Tractor,
  Trash2,
  Edit3,
  Upload,
  Search,
  CheckCircle2,
  AlertTriangle,
  ClipboardList,
} from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';
import { CropZone, Farm, Garden, Plant } from '../types';

const PLANT_PRESETS = [
  { name: 'Rose', species: 'Rosa', category: 'flowers', potColor: '#B86B4B' },
  { name: 'Jasmine', species: 'Jasminum', category: 'flowers', potColor: '#D8D4C5' },
  { name: 'Hibiscus', species: 'Hibiscus rosa-sinensis', category: 'flowers', potColor: '#C25B4E' },
  { name: 'Tulsi', species: 'Ocimum tenuiflorum', category: 'medicinal', potColor: '#B86B4B' },
  { name: 'Aloe Vera', species: 'Aloe barbadensis', category: 'medicinal', potColor: '#4E6B5C' },
  { name: 'Money Plant', species: 'Epipremnum aureum', category: 'indoor', potColor: '#D8D4C5' },
  { name: 'Snake Plant', species: 'Dracaena trifasciata', category: 'indoor', potColor: '#244A38' },
  { name: 'Marigold', species: 'Tagetes', category: 'flowers', potColor: '#B86B4B' },
] as const;

export const MySpacePage: React.FC = () => {
  const { user } = useAuth();
  const mode = user?.activeMode || 'home_garden';
  const isGarden = mode === 'home_garden';

  // Home Garden state
  const [gardens, setGardens] = useState<Garden[]>([]);
  const [plants, setPlants] = useState<Plant[]>([]);
  const [selectedGardenId, setSelectedGardenId] = useState<string>('');
  const [gardenName, setGardenName] = useState('');
  const [gardenEnv, setGardenEnv] = useState<Garden['environmentType']>('balcony');

  const [plantForm, setPlantForm] = useState({
    name: '',
    species: '',
    category: 'flowers' as Plant['category'],
    locationLabel: 'Balcony Shelf',
    potType: 'terracotta' as Plant['potType'],
    potColor: '#B86B4B',
    healthStatus: 'healthy' as Plant['healthStatus'],
    growthStage: 'vegetative' as Plant['growthStage'],
    heightCm: 28,
    wateringFrequencyDays: 2,
    photoUrl: '',
  });
  const [editingPlantId, setEditingPlantId] = useState<string | null>(null);

  // Agriculture state
  const [farms, setFarms] = useState<Farm[]>([]);
  const [zones, setZones] = useState<CropZone[]>([]);
  const [selectedFarmId, setSelectedFarmId] = useState<string>('');
  const [farmForm, setFarmForm] = useState({
    name: '',
    farmType: 'open_field' as Farm['farmType'],
    areaAcres: 5,
    soilType: 'Loamy',
  });
  const [zoneForm, setZoneForm] = useState({
    zoneName: '',
    fieldLabel: 'Field A',
    cropName: '',
    cropCategory: 'vegetables' as CropZone['cropCategory'],
    plantingDate: new Date().toISOString().slice(0, 10),
    areaAcres: 1,
    growthStage: 'vegetative' as CropZone['growthStage'],
    healthStatus: 'healthy' as CropZone['healthStatus'],
    photoUrl: '',
  });
  const [inspectionZoneId, setInspectionZoneId] = useState<string | null>(null);
  const [inspectionNote, setInspectionNote] = useState('');
  const [inspectionScore, setInspectionScore] = useState(88);

  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      if (isGarden) {
        const [gRes, pRes] = await Promise.all([
          apiRequest<{ gardens: Garden[] }>('/gardens'),
          apiRequest<{ plants: Plant[] }>(
            `/gardens/plants?search=${encodeURIComponent(search)}&category=${encodeURIComponent(
              filterCategory
            )}`
          ),
        ]);
        setGardens(gRes.gardens);
        setPlants(pRes.plants);
        if (!selectedGardenId && gRes.gardens[0]) {
          setSelectedGardenId(gRes.gardens[0]._id);
        }
      } else {
        const [fRes, zRes] = await Promise.all([
          apiRequest<{ farms: Farm[] }>('/farms'),
          apiRequest<{ zones: CropZone[] }>(
            `/farms/zones?search=${encodeURIComponent(search)}&cropCategory=${encodeURIComponent(
              filterCategory
            )}`
          ),
        ]);
        setFarms(fRes.farms);
        setZones(zRes.zones);
        if (!selectedFarmId && fRes.farms[0]) {
          setSelectedFarmId(fRes.farms[0]._id);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load workspace data.');
    } finally {
      setLoading(false);
    }
  }, [isGarden, search, filterCategory, selectedGardenId, selectedFarmId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handlePhotoUpload = async (file: File | undefined, target: 'plant' | 'zone') => {
    if (!file) return;
    setUploadingPhoto(true);
    setError('');
    try {
      const form = new FormData();
      form.append('image', file);
      const res = await apiRequest<{ url: string }>('/uploads/image', {
        method: 'POST',
        body: form,
      });
      if (target === 'plant') {
        setPlantForm((prev) => ({ ...prev, photoUrl: res.url }));
      } else {
        setZoneForm((prev) => ({ ...prev, photoUrl: res.url }));
      }
      setMessage('Photo uploaded securely.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Photo upload failed.');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleCreateGarden = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gardenName.trim()) return;
    setError('');
    try {
      const res = await apiRequest<{ garden: Garden }>('/gardens', {
        method: 'POST',
        body: JSON.stringify({ name: gardenName.trim(), environmentType: gardenEnv }),
      });
      setGardenName('');
      setSelectedGardenId(res.garden._id);
      setMessage(`Created garden "${res.garden.name}".`);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create garden.');
    }
  };

  const handleSavePlant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedGardenId) {
      setError('Create or select a virtual garden first.');
      return;
    }
    setError('');
    try {
      if (editingPlantId) {
        await apiRequest(`/gardens/plants/${editingPlantId}`, {
          method: 'PUT',
          body: JSON.stringify({ ...plantForm, gardenId: selectedGardenId }),
        });
        setMessage(`Updated "${plantForm.name}".`);
        setEditingPlantId(null);
      } else {
        await apiRequest('/gardens/plants', {
          method: 'POST',
          body: JSON.stringify({ ...plantForm, gardenId: selectedGardenId }),
        });
        setMessage(`Added "${plantForm.name}" to your garden & created watering schedule.`);
      }
      setPlantForm((prev) => ({ ...prev, name: '', species: '', photoUrl: '' }));
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save plant.');
    }
  };

  const handleDeletePlant = async (id: string) => {
    try {
      await apiRequest(`/gardens/plants/${id}`, { method: 'DELETE' });
      setMessage('Plant removed.');
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  const handleCreateFarm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!farmForm.name.trim()) return;
    setError('');
    try {
      const res = await apiRequest<{ farm: Farm }>('/farms', {
        method: 'POST',
        body: JSON.stringify(farmForm),
      });
      setFarmForm((prev) => ({ ...prev, name: '' }));
      setSelectedFarmId(res.farm._id);
      setMessage(`Created farm "${res.farm.name}".`);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create farm.');
    }
  };

  const handleCreateZone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFarmId) {
      setError('Create or select a farm first.');
      return;
    }
    setError('');
    try {
      await apiRequest('/farms/zones', {
        method: 'POST',
        body: JSON.stringify({ ...zoneForm, farmId: selectedFarmId }),
      });
      setZoneForm((prev) => ({ ...prev, zoneName: '', cropName: '', photoUrl: '' }));
      setMessage('Crop zone registered with irrigation schedule.');
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create crop zone.');
    }
  };

  const handleDeleteZone = async (id: string) => {
    try {
      await apiRequest(`/farms/zones/${id}`, { method: 'DELETE' });
      setMessage('Crop zone deleted.');
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete crop zone.');
    }
  };

  const handleAddInspection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inspectionZoneId || !inspectionNote.trim()) return;
    try {
      await apiRequest(`/farms/zones/${inspectionZoneId}/inspections`, {
        method: 'POST',
        body: JSON.stringify({
          inspectorNote: inspectionNote.trim(),
          healthScore: inspectionScore,
        }),
      });
      setInspectionNote('');
      setInspectionZoneId(null);
      setMessage('Inspection record saved.');
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save inspection.');
    }
  };

  return (
    <AppShell
      title={isGarden ? 'My Garden & Flower Pots' : 'My Farm & Crop Zones'}
      subtitle={
        isGarden
          ? 'Create virtual gardens, register pots, and track every plant'
          : 'Organize farms, crop zones, planting dates, and field inspections'
      }
    >
      <div className="space-y-6">
        {message && (
          <div className="flex items-center gap-2 rounded-2xl border border-lime-accent/40 bg-lime-accent/15 p-3.5 text-xs font-medium text-forest-green dark:text-lime-accent">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{message}</span>
          </div>
        )}
        {error && (
          <div className="flex items-center gap-2 rounded-2xl border border-red-500/35 bg-red-500/10 p-3.5 text-xs text-red-700 dark:text-red-300">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {isGarden ? (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Left Forms */}
            <div className="lg:col-span-5 space-y-6">
              <form onSubmit={handleCreateGarden} className="glass-card rounded-3xl p-6 space-y-4">
                <h2 className="font-heading text-lg font-bold flex items-center gap-2">
                  <Sprout className="h-5 w-5 text-lime-accent" />
                  1. Virtual Gardens ({gardens.length})
                </h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    placeholder="Garden name (e.g. Balcony)"
                    value={gardenName}
                    onChange={(e) => setGardenName(e.target.value)}
                    className="input-field"
                    required
                  />
                  <select
                    value={gardenEnv}
                    onChange={(e) => setGardenEnv(e.target.value as Garden['environmentType'])}
                    className="input-field"
                  >
                    <option value="balcony">Balcony</option>
                    <option value="indoor">Indoor</option>
                    <option value="terrace">Terrace</option>
                    <option value="outdoor_yard">Outdoor Yard</option>
                    <option value="kitchen_garden">Kitchen Garden</option>
                  </select>
                </div>
                <button type="submit" className="btn-secondary py-2 px-4 text-xs">
                  <Plus className="h-3.5 w-3.5" />
                  Create Garden
                </button>
                {gardens.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {gardens.map((g) => (
                      <button
                        key={g._id}
                        type="button"
                        onClick={() => setSelectedGardenId(g._id)}
                        className={`rounded-full px-3 py-1 text-xs font-semibold border transition ${
                          selectedGardenId === g._id
                            ? 'bg-lime-accent text-deep-green border-lime-accent'
                            : 'border-forest-green/20 dark:border-sage-green/20'
                        }`}
                      >
                        {g.name} ({g.plantCount ?? 0})
                      </button>
                    ))}
                  </div>
                )}
              </form>

              <form onSubmit={handleSavePlant} className="glass-card rounded-3xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-heading text-lg font-bold">
                    {editingPlantId ? 'Edit Flower Pot / Plant' : '2. Register Flower Pot / Plant'}
                  </h2>
                  {editingPlantId && (
                    <button
                      type="button"
                      onClick={() => setEditingPlantId(null)}
                      className="text-xs text-amber-500 underline"
                    >
                      Cancel
                    </button>
                  )}
                </div>

                {/* Quick Presets */}
                <div className="flex flex-wrap gap-1.5">
                  {PLANT_PRESETS.map((preset) => (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() =>
                        setPlantForm((prev) => ({
                          ...prev,
                          name: preset.name,
                          species: preset.species,
                          category: preset.category,
                          potColor: preset.potColor,
                        }))
                      }
                      className="rounded-full bg-forest-green/10 dark:bg-lime-accent/10 px-2.5 py-1 text-[11px] font-medium hover:bg-lime-accent/25 transition"
                    >
                      + {preset.name}
                    </button>
                  ))}
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    placeholder="Plant name"
                    value={plantForm.name}
                    onChange={(e) => setPlantForm((p) => ({ ...p, name: e.target.value }))}
                    className="input-field"
                  />
                  <input
                    type="text"
                    placeholder="Species (optional)"
                    value={plantForm.species}
                    onChange={(e) => setPlantForm((p) => ({ ...p, species: e.target.value }))}
                    className="input-field"
                  />
                  <select
                    value={plantForm.category}
                    onChange={(e) =>
                      setPlantForm((p) => ({ ...p, category: e.target.value as Plant['category'] }))
                    }
                    className="input-field"
                  >
                    <option value="flowers">Flowers</option>
                    <option value="indoor">Indoor Plants</option>
                    <option value="outdoor">Outdoor Plants</option>
                    <option value="herbs">Herbs</option>
                    <option value="vegetables">Vegetables</option>
                    <option value="medicinal">Medicinal Plants</option>
                  </select>
                  <select
                    value={plantForm.potType}
                    onChange={(e) =>
                      setPlantForm((p) => ({ ...p, potType: e.target.value as Plant['potType'] }))
                    }
                    className="input-field"
                  >
                    <option value="terracotta">Terracotta Pot</option>
                    <option value="ceramic">Ceramic Pot</option>
                    <option value="hanging">Hanging Basket</option>
                    <option value="planter_box">Planter Box</option>
                    <option value="ground">Ground Bed</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Location (e.g. East Railing)"
                    value={plantForm.locationLabel}
                    onChange={(e) => setPlantForm((p) => ({ ...p, locationLabel: e.target.value }))}
                    className="input-field"
                  />
                  <select
                    value={plantForm.healthStatus}
                    onChange={(e) =>
                      setPlantForm((p) => ({
                        ...p,
                        healthStatus: e.target.value as Plant['healthStatus'],
                      }))
                    }
                    className="input-field"
                  >
                    <option value="healthy">Healthy</option>
                    <option value="needs_attention">Needs Attention</option>
                    <option value="critical">Critical</option>
                  </select>
                  <input
                    type="number"
                    min={1}
                    max={30}
                    value={plantForm.wateringFrequencyDays}
                    onChange={(e) =>
                      setPlantForm((p) => ({
                        ...p,
                        wateringFrequencyDays: Number(e.target.value),
                      }))
                    }
                    placeholder="Water every N days"
                    className="input-field"
                  />
                  <label className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-forest-green/25 dark:border-sage-green/30 px-3 py-2 text-xs cursor-pointer hover:border-lime-accent">
                    <Upload className="h-3.5 w-3.5" />
                    {uploadingPhoto ? 'Uploading...' : plantForm.photoUrl ? 'Photo Attached' : 'Upload Photo'}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handlePhotoUpload(e.target.files?.[0], 'plant')}
                    />
                  </label>
                </div>

                <button type="submit" className="btn-primary w-full text-sm">
                  <Plus className="h-4 w-4" />
                  {editingPlantId ? 'Save Plant Changes' : 'Add Plant to Garden'}
                </button>
              </form>
            </div>

            {/* Right Plants Grid */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-forest-green/50 dark:text-sage-green/60" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search plants or locations..."
                    className="input-field pl-10"
                  />
                </div>
                <select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  className="input-field w-44"
                >
                  <option value="">All Categories</option>
                  <option value="flowers">Flowers</option>
                  <option value="indoor">Indoor</option>
                  <option value="outdoor">Outdoor</option>
                  <option value="herbs">Herbs</option>
                  <option value="vegetables">Vegetables</option>
                  <option value="medicinal">Medicinal</option>
                </select>
              </div>

              {loading ? (
                <div className="glass-card rounded-3xl p-8 text-center text-sm">Loading plants...</div>
              ) : plants.length === 0 ? (
                <div className="glass-card rounded-3xl p-10 text-center space-y-2">
                  <p className="font-heading text-lg font-bold">No plants registered yet</p>
                  <p className="text-xs text-forest-green/75 dark:text-sage-green">
                    Create a virtual garden and click a quick preset like Rose or Tulsi to begin.
                  </p>
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                  {plants.map((plant) => (
                    <div key={plant._id} className="glass-card rounded-3xl p-5 space-y-3">
                      {plant.photoUrl && (
                        <img
                          src={plant.photoUrl}
                          alt={plant.name}
                          className="h-36 w-full rounded-2xl object-cover"
                        />
                      )}
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-heading text-lg font-bold">{plant.name}</h3>
                          <p className="text-xs text-forest-green/70 dark:text-sage-green">
                            {plant.category} &middot; {plant.locationLabel}
                          </p>
                        </div>
                        <span
                          className={`rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ${
                            plant.healthStatus === 'healthy'
                              ? 'bg-lime-accent/20 text-forest-green dark:text-lime-accent'
                              : 'bg-amber-500/20 text-amber-500'
                          }`}
                        >
                          {plant.healthStatus.replace('_', ' ')}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs text-forest-green/75 dark:text-sage-green pt-1">
                        <span>
                          {plant.potType} &middot; Water every {plant.wateringFrequencyDays}d
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingPlantId(plant._id);
                              setSelectedGardenId(plant.gardenId);
                              setPlantForm({
                                name: plant.name,
                                species: plant.species || '',
                                category: plant.category,
                                locationLabel: plant.locationLabel,
                                potType: plant.potType,
                                potColor: plant.potColor,
                                healthStatus: plant.healthStatus,
                                growthStage: plant.growthStage,
                                heightCm: plant.heightCm,
                                wateringFrequencyDays: plant.wateringFrequencyDays,
                                photoUrl: plant.photoUrl || '',
                              });
                            }}
                            aria-label={`Edit ${plant.name}`}
                            className="rounded-lg p-1.5 hover:bg-forest-green/10"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeletePlant(plant._id)}
                            aria-label={`Delete ${plant.name}`}
                            className="rounded-lg p-1.5 text-red-500 hover:bg-red-500/10"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          /* AGRICULTURE MODE */
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-6">
              <form onSubmit={handleCreateFarm} className="glass-card rounded-3xl p-6 space-y-4">
                <h2 className="font-heading text-lg font-bold flex items-center gap-2">
                  <Tractor className="h-5 w-5 text-lime-accent" />
                  1. Agricultural Farms ({farms.length})
                </h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    placeholder="Farm name"
                    value={farmForm.name}
                    onChange={(e) => setFarmForm((f) => ({ ...f, name: e.target.value }))}
                    className="input-field"
                  />
                  <select
                    value={farmForm.farmType}
                    onChange={(e) =>
                      setFarmForm((f) => ({ ...f, farmType: e.target.value as Farm['farmType'] }))
                    }
                    className="input-field"
                  >
                    <option value="open_field">Open Field</option>
                    <option value="greenhouse">Greenhouse</option>
                    <option value="polyhouse">Polyhouse</option>
                    <option value="orchard">Orchard</option>
                    <option value="mixed">Mixed Farm</option>
                  </select>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    value={farmForm.areaAcres}
                    onChange={(e) =>
                      setFarmForm((f) => ({ ...f, areaAcres: Number(e.target.value) }))
                    }
                    placeholder="Area (acres)"
                    className="input-field"
                  />
                  <input
                    type="text"
                    value={farmForm.soilType}
                    onChange={(e) => setFarmForm((f) => ({ ...f, soilType: e.target.value }))}
                    placeholder="Soil type"
                    className="input-field"
                  />
                </div>
                <button type="submit" className="btn-secondary py-2 px-4 text-xs">
                  <Plus className="h-3.5 w-3.5" />
                  Create Farm
                </button>
                {farms.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {farms.map((f) => (
                      <button
                        key={f._id}
                        type="button"
                        onClick={() => setSelectedFarmId(f._id)}
                        className={`rounded-full px-3 py-1 text-xs font-semibold border transition ${
                          selectedFarmId === f._id
                            ? 'bg-lime-accent text-deep-green border-lime-accent'
                            : 'border-forest-green/20 dark:border-sage-green/20'
                        }`}
                      >
                        {f.name} ({f.zoneCount ?? 0} zones)
                      </button>
                    ))}
                  </div>
                )}
              </form>

              <form onSubmit={handleCreateZone} className="glass-card rounded-3xl p-6 space-y-4">
                <h2 className="font-heading text-lg font-bold">2. Register Crop Zone</h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    placeholder="Zone name (e.g. Zone A)"
                    value={zoneForm.zoneName}
                    onChange={(e) => setZoneForm((z) => ({ ...z, zoneName: e.target.value }))}
                    className="input-field"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Crop name (e.g. Tomato)"
                    value={zoneForm.cropName}
                    onChange={(e) => setZoneForm((z) => ({ ...z, cropName: e.target.value }))}
                    className="input-field"
                  />
                  <select
                    value={zoneForm.cropCategory}
                    onChange={(e) =>
                      setZoneForm((z) => ({
                        ...z,
                        cropCategory: e.target.value as CropZone['cropCategory'],
                      }))
                    }
                    className="input-field"
                  >
                    <option value="vegetables">Vegetables</option>
                    <option value="flowers">Flowers</option>
                    <option value="fruits">Fruits</option>
                    <option value="grains">Grains</option>
                    <option value="herbs">Herbs</option>
                    <option value="pulses">Pulses</option>
                  </select>
                  <select
                    value={zoneForm.growthStage}
                    onChange={(e) =>
                      setZoneForm((z) => ({
                        ...z,
                        growthStage: e.target.value as CropZone['growthStage'],
                      }))
                    }
                    className="input-field"
                  >
                    <option value="sowing">Sowing</option>
                    <option value="germination">Germination</option>
                    <option value="vegetative">Vegetative</option>
                    <option value="flowering">Flowering</option>
                    <option value="fruiting">Fruiting</option>
                    <option value="harvest_ready">Harvest Ready</option>
                  </select>
                  <input
                    type="date"
                    value={zoneForm.plantingDate}
                    onChange={(e) => setZoneForm((z) => ({ ...z, plantingDate: e.target.value }))}
                    className="input-field"
                  />
                  <label className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-forest-green/25 dark:border-sage-green/30 px-3 py-2 text-xs cursor-pointer">
                    <Upload className="h-3.5 w-3.5" />
                    {uploadingPhoto ? 'Uploading...' : zoneForm.photoUrl ? 'Photo Attached' : 'Crop Photo'}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handlePhotoUpload(e.target.files?.[0], 'zone')}
                    />
                  </label>
                </div>
                <button type="submit" className="btn-primary w-full text-sm">
                  <Plus className="h-4 w-4" />
                  Register Crop Zone
                </button>
              </form>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-forest-green/50 dark:text-sage-green/60" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search crop zones or crops..."
                  className="input-field pl-10"
                />
              </div>

              {zones.length === 0 ? (
                <div className="glass-card rounded-3xl p-10 text-center space-y-2">
                  <p className="font-heading text-lg font-bold">No crop zones registered yet</p>
                  <p className="text-xs text-forest-green/75 dark:text-sage-green">
                    Create a farm and add your first crop zone to track field health and inspections.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {zones.map((zone) => (
                    <div key={zone._id} className="glass-card rounded-3xl p-5 space-y-3">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <h3 className="font-heading text-lg font-bold">
                            {zone.zoneName} &mdash; {zone.cropName}
                          </h3>
                          <p className="text-xs text-forest-green/70 dark:text-sage-green">
                            {zone.fieldLabel} &middot; Stage: {zone.growthStage.replace('_', ' ')} &middot; Planted{' '}
                            {new Date(zone.plantingDate).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ${
                              zone.healthStatus === 'healthy'
                                ? 'bg-lime-accent/20 text-forest-green dark:text-lime-accent'
                                : 'bg-amber-500/20 text-amber-500'
                            }`}
                          >
                            {zone.healthStatus.replace('_', ' ')}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setInspectionZoneId(inspectionZoneId === zone._id ? null : zone._id)
                            }
                            className="btn-secondary py-1.5 px-3 text-xs"
                          >
                            <ClipboardList className="h-3.5 w-3.5" />
                            Inspect
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteZone(zone._id)}
                            aria-label={`Delete ${zone.zoneName}`}
                            className="rounded-lg p-1.5 text-red-500 hover:bg-red-500/10"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      {inspectionZoneId === zone._id && (
                        <form
                          onSubmit={handleAddInspection}
                          className="rounded-2xl border border-forest-green/15 dark:border-sage-green/20 bg-white/40 dark:bg-deep-green/50 p-4 space-y-3"
                        >
                          <div className="grid gap-3 sm:grid-cols-3">
                            <input
                              type="text"
                              required
                              placeholder="Field inspection note"
                              value={inspectionNote}
                              onChange={(e) => setInspectionNote(e.target.value)}
                              className="input-field sm:col-span-2"
                            />
                            <input
                              type="number"
                              min={0}
                              max={100}
                              value={inspectionScore}
                              onChange={(e) => setInspectionScore(Number(e.target.value))}
                              placeholder="Health Score (0-100)"
                              className="input-field"
                            />
                          </div>
                          <button type="submit" className="btn-primary py-2 px-4 text-xs">
                            Save Inspection Record
                          </button>
                        </form>
                      )}

                      {zone.inspections?.length > 0 && (
                        <div className="border-t border-forest-green/10 dark:border-sage-green/15 pt-2 space-y-1">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-forest-green/70 dark:text-sage-green">
                            Latest Inspection ({zone.inspections[0].healthScore}/100)
                          </p>
                          <p className="text-xs">{zone.inspections[0].inspectorNote}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
};
