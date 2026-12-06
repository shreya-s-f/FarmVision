import { Router } from 'express';
import { body } from 'express-validator';
import { protect } from '../middleware/auth.js';
import { handleValidation } from '../middleware/validate.js';
import {
  getAnalytics,
  createGrowthRecord,
  deleteGrowthRecord,
} from '../controllers/analyticsController.js';

const router = Router();
router.use(protect);

router.get('/', getAnalytics);
router.post(
  '/records',
  [body('targetName').trim().notEmpty().withMessage('Plant or crop name is required')],
  handleValidation,
  createGrowthRecord
);
router.delete('/records/:id', deleteGrowthRecord);

export default router;
