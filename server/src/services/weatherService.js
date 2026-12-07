import { env } from '../config/env.js';

export function buildPlantCareAdvice({ temperatureC, humidity, rainMm, windKmh }) {
  const advice = [];
  const alerts = [];

  if (temperatureC >= 33) {
    alerts.push('High heat conditions detected');
    advice.push('Water balcony and outdoor pots early morning to reduce evaporation.');
    advice.push('Provide afternoon shade cloth for tender herbs and flowers.');
  } else if (temperatureC <= 10) {
    alerts.push('Cool temperature alert');
    advice.push('Move tropical indoor plants away from cold drafts and reduce watering.');
  }

  if (humidity >= 80) {
    alerts.push('Elevated humidity (fungal watch)');
    advice.push('Increase spacing between pots and avoid wetting leaves in the evening.');
  } else if (humidity <= 35) {
    advice.push('Low humidity: mist tropical indoor foliage or group pots on pebble trays.');
  }

  if (rainMm >= 5) {
    alerts.push('Rainfall forecasted');
    advice.push('Pause manual irrigation for open beds and check pot drainage holes.');
  }

  if (windKmh >= 30) {
    alerts.push('Strong wind warning');
    advice.push('Secure tall trellises and move lightweight balcony flower pots to shelter.');
  }

  if (advice.length === 0) {
    advice.push('Mild growing conditions today—ideal for routine pruning, repotting, and scouting.');
  }

  return { alerts, advice };
}

export async function fetchWeatherForCity(cityInput) {
  const city = (cityInput || '').trim() || 'Pune';

  if (env.openWeatherApiKey) {
    try {
      const owUrl = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
        city
      )}&units=metric&appid=${env.openWeatherApiKey}`;
      const res = await fetch(owUrl, { signal: AbortSignal.timeout(8000) });
      if (res.ok) {
        const data = await res.json();
        const metrics = {
          location: `${data.name}, ${data.sys?.country || ''}`.trim(),
          temperatureC: Math.round(data.main?.temp ?? 0),
          humidity: Math.round(data.main?.humidity ?? 0),
          windKmh: Math.round((data.wind?.speed ?? 0) * 3.6),
          rainMm: Number(data.rain?.['1h'] || data.rain?.['3h'] || 0),
          condition: data.weather?.[0]?.description || 'Clear',
          provider: 'openweathermap',
        };
        return { ...metrics, ...buildPlantCareAdvice(metrics) };
      }
    } catch {
      // Fall through to Open-Meteo if OpenWeatherMap fails or key is still activating
    }
  }

  const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
    city
  )}&count=1&language=en&format=json`;
  const geoRes = await fetch(geoUrl, { signal: AbortSignal.timeout(8000) });
  if (!geoRes.ok) {
    throw Object.assign(new Error('Geocoding service unavailable'), { status: 503 });
  }
  const geoData = await geoRes.json();
  const place = geoData.results?.[0];
  if (!place) {
    throw Object.assign(new Error(`Location "${city}" not found`), { status: 404 });
  }

  const forecastUrl = `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m&daily=precipitation_sum,temperature_2m_max,temperature_2m_min&timezone=auto`;
  const wRes = await fetch(forecastUrl, { signal: AbortSignal.timeout(8000) });
  if (!wRes.ok) {
    throw Object.assign(new Error('Weather forecast service unavailable'), { status: 503 });
  }
  const wData = await wRes.json();
  const cur = wData.current || {};

  const metrics = {
    location: `${place.name}${place.country ? `, ${place.country}` : ''}`,
    temperatureC: Math.round(cur.temperature_2m ?? 0),
    humidity: Math.round(cur.relative_humidity_2m ?? 0),
    windKmh: Math.round(cur.wind_speed_10m ?? 0),
    rainMm: Number(wData.daily?.precipitation_sum?.[0] ?? cur.precipitation ?? 0),
    condition:
      (cur.precipitation ?? 0) > 0
        ? 'Rain / Showers'
        : (cur.temperature_2m ?? 22) > 30
        ? 'Warm & Sunny'
        : 'Partly Clear',
    dailyForecast: (wData.daily?.time || []).slice(0, 5).map((date, idx) => ({
      date,
      maxC: wData.daily.temperature_2m_max?.[idx],
      minC: wData.daily.temperature_2m_min?.[idx],
      rainMm: wData.daily.precipitation_sum?.[idx],
    })),
    provider: 'open-meteo',
  };

  return { ...metrics, ...buildPlantCareAdvice(metrics) };
}
