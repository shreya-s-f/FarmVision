import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Save, Upload, Lock, LogOut, CheckCircle2, AlertCircle } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { apiRequest } from '../services/api';
import { GrowingEnvironment, UserCategory } from '../types';

export const SettingsPage: React.FC = () => {
  const { user, updateProfile, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [city, setCity] = useState(user?.location?.city || '');
  const [country, setCountry] = useState(user?.location?.country || '');
  const [userCategory, setUserCategory] = useState<UserCategory>(
    user?.userCategory || 'home_gardener'
  );
  const [env, setEnv] = useState<GrowingEnvironment>(
    user?.preferredGrowingEnvironment || 'balcony'
  );
  const [profilePhoto, setProfilePhoto] = useState(user?.profilePhoto || '');
  const [notifSettings, setNotifSettings] = useState(
    user?.notificationSettings || {
      wateringReminders: true,
      fertilizerReminders: true,
      weatherAlerts: true,
      aiCompletionAlerts: true,
    }
  );

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;
    setFullName(user.fullName || '');
    setCity(user.location?.city || '');
    setCountry(user.location?.country || '');
    setUserCategory(user.userCategory || 'home_gardener');
    setEnv(user.preferredGrowingEnvironment || 'balcony');
    setProfilePhoto(user.profilePhoto || '');
    if (user.notificationSettings) {
      setNotifSettings(user.notificationSettings);
    }
  }, [user]);

  const handlePhotoUpload = async (file: File | undefined) => {
    if (!file) return;
    const fd = new FormData();
    fd.append('image', file);
    const res = await apiRequest<{ url: string }>('/uploads/image', { method: 'POST', body: fd });
    setProfilePhoto(res.url);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      await updateProfile({
        fullName,
        location: { city, country },
        userCategory,
        preferredGrowingEnvironment: env,
        profilePhoto,
        notificationSettings: notifSettings,
        themePreference: theme,
      });
      setMessage('Profile and preferences saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save profile.');
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      await apiRequest('/auth/password', {
        method: 'PUT',
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      setCurrentPassword('');
      setNewPassword('');
      setMessage('Password updated successfully.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to change password.');
    }
  };

  return (
    <AppShell
      title="Profile & Settings"
      subtitle="Manage personal info, gardening/farming preferences, theme, and security"
    >
      <div className="space-y-6 max-w-4xl">
        {message && (
          <div className="flex items-center gap-2 rounded-2xl border border-lime-accent/40 bg-lime-accent/15 p-3.5 text-xs text-forest-green dark:text-lime-accent">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{message}</span>
          </div>
        )}
        {error && (
          <div className="flex items-center gap-2 rounded-2xl border border-red-500/35 bg-red-500/10 p-3.5 text-xs text-red-400">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSaveProfile} className="glass-card rounded-3xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              {profilePhoto ? (
                <img src={profilePhoto} alt={fullName} className="h-16 w-16 rounded-full object-cover" />
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-lime-accent/25 font-heading text-xl font-bold text-lime-accent">
                  {fullName.slice(0, 2).toUpperCase()}
                </div>
              )}
              <div>
                <h2 className="font-heading text-lg font-bold">{fullName}</h2>
                <p className="text-xs text-forest-green/70 dark:text-sage-green">{user?.email}</p>
              </div>
            </div>
            <label className="btn-secondary py-2 px-4 text-xs cursor-pointer">
              <Upload className="h-3.5 w-3.5" />
              Upload Avatar
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handlePhotoUpload(e.target.files?.[0])}
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-xs font-semibold uppercase">Full Name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="input-field"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold uppercase">User Category</label>
              <select
                value={userCategory}
                onChange={(e) => setUserCategory(e.target.value as UserCategory)}
                className="input-field"
              >
                <option value="home_gardener">Home Gardener</option>
                <option value="farmer">Farmer</option>
                <option value="both">Both</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold uppercase">City</label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="input-field"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold uppercase">Country</label>
              <input
                type="text"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="input-field"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold uppercase">Preferred Environment</label>
              <select
                value={env}
                onChange={(e) => setEnv(e.target.value as GrowingEnvironment)}
                className="input-field"
              >
                <option value="balcony">Balcony</option>
                <option value="indoor">Indoor</option>
                <option value="terrace">Terrace</option>
                <option value="outdoor_yard">Outdoor Yard</option>
                <option value="greenhouse">Greenhouse</option>
                <option value="open_farm">Open Farm</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold uppercase">Theme</label>
              <select
                value={theme}
                onChange={(e) => setTheme(e.target.value as 'dark' | 'light')}
                className="input-field"
              >
                <option value="dark">Dark Botanical</option>
                <option value="light">Light Cream</option>
              </select>
            </div>
          </div>

          <div className="grid gap-2 sm:grid-cols-2 pt-2">
            {(
              [
                ['wateringReminders', 'Watering Reminders'],
                ['fertilizerReminders', 'Fertilizer Reminders'],
                ['weatherAlerts', 'Weather Alerts'],
                ['aiCompletionAlerts', 'AI Scan Notifications'],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="flex items-center gap-2.5 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={notifSettings[key]}
                  onChange={(e) =>
                    setNotifSettings((prev) => ({ ...prev, [key]: e.target.checked }))
                  }
                  className="rounded border-sage-green text-lime-accent"
                />
                <span>{label}</span>
              </label>
            ))}
          </div>

          <button type="submit" className="btn-primary text-sm">
            <Save className="h-4 w-4" />
            Save Profile &amp; Preferences
          </button>
        </form>

        <form onSubmit={handleChangePassword} className="glass-card rounded-3xl p-6 space-y-4">
          <h2 className="font-heading text-lg font-bold flex items-center gap-2">
            <Lock className="h-4 w-4 text-lime-accent" />
            Password &amp; Security
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              type="password"
              required
              placeholder="Current password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="input-field"
            />
            <input
              type="password"
              required
              minLength={6}
              placeholder="New password (min 6 chars)"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="input-field"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button type="submit" className="btn-secondary text-sm">
              Update Password
            </button>
            <button
              type="button"
              onClick={async () => {
                await logout();
                navigate('/');
              }}
              className="inline-flex items-center gap-2 rounded-full border border-red-500/35 px-4 py-2 text-xs font-semibold text-red-400 hover:bg-red-500/10"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </form>
      </div>
    </AppShell>
  );
};
