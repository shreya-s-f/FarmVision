import React, { useCallback, useEffect, useState } from 'react';
import { CloudSun, Droplets, Wind, CloudRain, AlertTriangle, Search, Sprout } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';

interface WeatherData {
  location: string;
  temperatureC: number;
  humidity: number;
  windKmh: number;
  rainMm: number;
  condition: string;
  alerts: string[];
  advice: string[];
  dailyForecast?: Array<{ date: string; maxC: number; minC: number; rainMm: number }>;
  provider: string;
}

export const WeatherPage: React.FC = () => {
  const { user } = useAuth();
  const [city, setCity] = useState(user?.location?.city || 'Pune');
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchWeather = useCallback(async (targetCity: string) => {
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest<{ weather: WeatherData }>(
        `/weather?city=${encodeURIComponent(targetCity)}`
      );
      setWeather(res.weather);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to fetch live weather.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchWeather(city);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <AppShell
      title="Weather & Microclimate"
      subtitle="Live local conditions paired with tailored plant & crop care advice"
    >
      <div className="space-y-6">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            fetchWeather(city);
          }}
          className="flex flex-wrap gap-3 max-w-lg"
        >
          <div className="relative flex-1 min-w-[200px]">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-forest-green/50 dark:text-sage-green/60" />
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Enter city (e.g. Pune, Austin)"
              className="input-field pl-10"
            />
          </div>
          <button type="submit" className="btn-primary py-2.5 px-5 text-sm">
            Check Weather
          </button>
        </form>

        {error && (
          <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-800 dark:text-amber-200">
            {error}
          </div>
        )}

        {loading ? (
          <div className="glass-card rounded-3xl p-8 h-48 animate-pulse" />
        ) : weather ? (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="glass-card rounded-3xl p-5 space-y-1">
                <div className="flex items-center justify-between text-xs uppercase text-forest-green/70 dark:text-sage-green">
                  <span>Temperature</span>
                  <CloudSun className="h-4 w-4 text-lime-accent" />
                </div>
                <p className="font-heading text-3xl font-extrabold">{weather.temperatureC}&deg;C</p>
                <p className="text-xs text-forest-green/70 dark:text-sage-green">
                  {weather.location} &middot; {weather.condition}
                </p>
              </div>
              <div className="glass-card rounded-3xl p-5 space-y-1">
                <div className="flex items-center justify-between text-xs uppercase text-forest-green/70 dark:text-sage-green">
                  <span>Humidity</span>
                  <Droplets className="h-4 w-4 text-sky-400" />
                </div>
                <p className="font-heading text-3xl font-extrabold">{weather.humidity}%</p>
                <p className="text-xs text-forest-green/70 dark:text-sage-green">Relative air moisture</p>
              </div>
              <div className="glass-card rounded-3xl p-5 space-y-1">
                <div className="flex items-center justify-between text-xs uppercase text-forest-green/70 dark:text-sage-green">
                  <span>Rainfall</span>
                  <CloudRain className="h-4 w-4 text-sky-300" />
                </div>
                <p className="font-heading text-3xl font-extrabold">{weather.rainMm} mm</p>
                <p className="text-xs text-forest-green/70 dark:text-sage-green">Expected precipitation</p>
              </div>
              <div className="glass-card rounded-3xl p-5 space-y-1">
                <div className="flex items-center justify-between text-xs uppercase text-forest-green/70 dark:text-sage-green">
                  <span>Wind Speed</span>
                  <Wind className="h-4 w-4 text-lime-accent" />
                </div>
                <p className="font-heading text-3xl font-extrabold">{weather.windKmh} km/h</p>
                <p className="text-xs text-forest-green/70 dark:text-sage-green">
                  Source: {weather.provider}
                </p>
              </div>
            </div>

            {weather.alerts.length > 0 && (
              <div className="glass-card rounded-3xl p-6 border-amber-500/35 space-y-2">
                <h2 className="font-heading text-lg font-bold flex items-center gap-2 text-amber-400">
                  <AlertTriangle className="h-5 w-5" />
                  Weather Alerts
                </h2>
                <div className="flex flex-wrap gap-2">
                  {weather.alerts.map((a) => (
                    <span
                      key={a}
                      className="rounded-full bg-amber-500/20 px-3 py-1 text-xs font-semibold text-amber-300"
                    >
                      {a}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="glass-card rounded-3xl p-6 space-y-3">
              <h2 className="font-heading text-lg font-bold flex items-center gap-2">
                <Sprout className="h-5 w-5 text-lime-accent" />
                Plant &amp; Crop Care Recommendations
              </h2>
              <ul className="space-y-2 text-sm">
                {weather.advice.map((tip) => (
                  <li key={tip} className="rounded-2xl bg-forest-green/10 dark:bg-deep-green/60 px-4 py-3">
                    {tip}
                  </li>
                ))}
              </ul>
            </div>

            {weather.dailyForecast && weather.dailyForecast.length > 0 && (
              <div className="grid gap-3 sm:grid-cols-5">
                {weather.dailyForecast.map((d) => (
                  <div key={d.date} className="glass-card rounded-2xl p-4 text-center space-y-1">
                    <p className="text-xs font-bold text-lime-accent">{d.date}</p>
                    <p className="font-heading text-lg font-bold">
                      {Math.round(d.maxC)}&deg; / {Math.round(d.minC)}&deg;
                    </p>
                    <p className="text-xs text-forest-green/70 dark:text-sage-green">
                      Rain: {d.rainMm} mm
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : null}
      </div>
    </AppShell>
  );
};
