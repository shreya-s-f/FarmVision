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
