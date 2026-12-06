import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import { getWeather } from '../controllers/weatherController.js';

const router = Router();
router.get('/', protect, getWeather);

export default router;
