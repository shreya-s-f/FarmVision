import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, AlertCircle, Sprout } from 'lucide-react';
import { Logo } from '../components/common/Logo';
import { BotanicalBackground } from '../components/common/BotanicalBackground';
import { useAuth } from '../context/AuthContext';
import { GrowingEnvironment, UserCategory } from '../types';

export const RegisterPage: React.FC = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [userCategory, setUserCategory] = useState<UserCategory>('home_gardener');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('');
  const [preferredGrowingEnvironment, setPreferredGrowingEnvironment] =
    useState<GrowingEnvironment>('balcony');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (fullName.trim().length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      await register({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
        userCategory,
        location: { city: city.trim(), country: country.trim() },
        preferredGrowingEnvironment,
      });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full bg-cream dark:bg-dark-bg bg-botanical-radial flex items-center justify-center px-4 py-12">
      <BotanicalBackground variant="hero" />
      <div className="relative z-10 w-full max-w-xl space-y-6">
        <div className="flex justify-center">
          <Link to="/">
            <Logo />
          </Link>
        </div>

        <div className="glass-card rounded-3xl p-8 space-y-6">
          <div className="space-y-2 text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full glass-pill px-3 py-1 text-xs font-semibold text-forest-green dark:text-lime-accent">
              <Sprout className="h-3.5 w-3.5" />
              Grow Smarter. Live Greener.
            </span>
            <h1 className="font-heading text-3xl font-bold">Create Your FarmVision Account</h1>
            <p className="text-sm text-forest-green/75 dark:text-sage-green">
              Manage flower pots, crop zones, or both from one unified account.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-2xl border border-red-500/30 bg-red-500/10 p-3.5 text-xs text-red-700 dark:text-red-300"
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2 space-y-1.5">
              <label htmlFor="reg-name" className="text-xs font-semibold uppercase tracking-wider">
                Full Name
              </label>
              <input
                id="reg-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Ananya Deshmukh"
                className="input-field"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="reg-email" className="text-xs font-semibold uppercase tracking-wider">
                Email Address
              </label>
              <input
                id="reg-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="input-field"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="reg-password" className="text-xs font-semibold uppercase tracking-wider">
                Password
              </label>
              <input
                id="reg-password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min. 6 characters"
                className="input-field"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="reg-category" className="text-xs font-semibold uppercase tracking-wider">
                Grower Type
              </label>
              <select
                id="reg-category"
                value={userCategory}
                onChange={(e) => setUserCategory(e.target.value as UserCategory)}
                className="input-field"
              >
                <option value="home_gardener">Home Gardener</option>
                <option value="farmer">Agricultural Farmer</option>
                <option value="both">Both Home Garden &amp; Farm</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="reg-env" className="text-xs font-semibold uppercase tracking-wider">
                Preferred Environment
              </label>
              <select
                id="reg-env"
                value={preferredGrowingEnvironment}
                onChange={(e) =>
                  setPreferredGrowingEnvironment(e.target.value as GrowingEnvironment)
                }
                className="input-field"
              >
                <option value="balcony">Balcony Garden</option>
                <option value="indoor">Indoor Pots</option>
                <option value="terrace">Terrace Garden</option>
                <option value="outdoor_yard">Outdoor Yard</option>
                <option value="greenhouse">Greenhouse / Polyhouse</option>
                <option value="open_farm">Open Crop Farm</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="reg-city" className="text-xs font-semibold uppercase tracking-wider">
                City / Region
              </label>
              <input
                id="reg-city"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g. Pune"
                className="input-field"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="reg-country" className="text-xs font-semibold uppercase tracking-wider">
                Country
              </label>
              <input
                id="reg-country"
                type="text"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                placeholder="e.g. India"
                className="input-field"
              />
            </div>

            <div className="sm:col-span-2 pt-2">
              <button type="submit" disabled={submitting} className="btn-primary w-full">
                {submitting ? 'Creating Account...' : 'Create Account'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </form>

          <p className="text-center text-sm text-forest-green/80 dark:text-sage-green">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-forest-green dark:text-lime-accent hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
