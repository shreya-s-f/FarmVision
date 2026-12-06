export type UserCategory = 'home_gardener' | 'farmer' | 'both';
export type AppMode = 'home_garden' | 'agriculture';
export type GrowingEnvironment =
  | 'balcony'
  | 'indoor'
  | 'terrace'
  | 'outdoor_yard'
  | 'greenhouse'
  | 'open_farm';

export interface UserLocation {
  city: string;
  country: string;
  latitude?: number | null;
  longitude?: number | null;
}

export interface User {
  _id: string;
  fullName: string;
  email: string;
  role: 'user' | 'admin';
  userCategory: UserCategory;
  activeMode: AppMode;
  location: UserLocation;
  preferredGrowingEnvironment: GrowingEnvironment;
  profilePhoto?: string;
  gardeningPreferences?: {
    experienceLevel: 'beginner' | 'intermediate' | 'expert';
    favoriteCategories: string[];
  };
  agriculturalPreferences?: {
    farmScale: string;
    primaryCrops: string[];
    irrigationType: string;
  };
  notificationSettings?: {
    wateringReminders: boolean;
    fertilizerReminders: boolean;
    weatherAlerts: boolean;
    aiCompletionAlerts: boolean;
  };
  themePreference?: 'dark' | 'light';
  createdAt?: string;
}

export interface AuthResponse {
  success: boolean;
  token: string;
  user: User;
}

export interface Garden {
  _id: string;
  name: string;
  environmentType: 'balcony' | 'indoor' | 'terrace' | 'outdoor_yard' | 'kitchen_garden';
  sunlightLevel: string;
  description?: string;
  plantCount?: number;
}

export interface Plant {
  _id: string;
  gardenId: string;
  name: string;
  species?: string;
  category: 'flowers' | 'indoor' | 'outdoor' | 'herbs' | 'vegetables' | 'medicinal';
  locationLabel: string;
  potType: 'terracotta' | 'ceramic' | 'hanging' | 'planter_box' | 'ground';
  potColor: string;
  healthStatus: 'healthy' | 'needs_attention' | 'critical';
  growthStage: 'seedling' | 'vegetative' | 'budding' | 'flowering' | 'fruiting' | 'mature';
  heightCm: number;
  wateringFrequencyDays: number;
  sunlightNeeds: string;
  photoUrl?: string;
  notes?: string;
  position3D: { x: number; y: number; z: number };
}

export interface Farm {
  _id: string;
  name: string;
  farmType: 'open_field' | 'greenhouse' | 'polyhouse' | 'orchard' | 'mixed';
  areaAcres: number;
  locationName?: string;
  soilType?: string;
  irrigationMethod?: string;
  description?: string;
  zoneCount?: number;
}

export interface CropInspection {
  _id: string;
  inspectedAt: string;
  inspectorNote: string;
  healthScore: number;
  moisturePercent: number;
  photoUrl?: string;
}

export interface CropZone {
  _id: string;
  farmId: string;
  zoneName: string;
  fieldLabel: string;
  cropName: string;
  cropCategory: 'vegetables' | 'flowers' | 'grains' | 'fruits' | 'herbs' | 'pulses';
  plantingDate: string;
  areaAcres: number;
  growthStage: 'sowing' | 'germination' | 'vegetative' | 'flowering' | 'fruiting' | 'harvest_ready';
  healthStatus: 'healthy' | 'needs_attention' | 'critical';
  photoUrl?: string;
  position3D: { x: number; z: number };
  inspections: CropInspection[];
}
