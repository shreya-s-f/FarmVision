import { fetchWeatherForCity } from '../services/weatherService.js';

export async function getWeather(req, res, next) {
  try {
    const city = req.query.city || req.user.location?.city || 'Pune';
    const fetcher = req.app.locals.weatherFetcher || fetchWeatherForCity;
    const weather = await fetcher(city);
    res.json({ success: true, weather });
  } catch (err) {
    if (err.status) {
      return res.status(err.status).json({ success: false, message: err.message });
    }
    return res.status(503).json({
      success: false,
      message: 'Live weather service is currently unreachable. Please try again later.',
    });
  }
}
