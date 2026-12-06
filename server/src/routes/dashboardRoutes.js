import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import { getDashboardSummary } from '../controllers/dashboardController.js';

const router = Router();
router.get('/', protect, getDashboardSummary);

export default router;
