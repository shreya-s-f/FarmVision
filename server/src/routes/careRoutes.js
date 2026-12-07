import { Router } from 'express';
import { body } from 'express-validator';
import { protect } from '../middleware/auth.js';
import { handleValidation } from '../middleware/validate.js';
import {
  listCareSchedules,
  createCareSchedule,
  updateCareSchedule,
  syncPlantSchedules,
  completeCareSchedule,
  deleteCareSchedule,
} from '../controllers/careController.js';

const router = Router();
router.use(protect);

router.get('/schedules', listCareSchedules);
router.post(
  '/schedules',
  [
    body('targetName').trim().notEmpty().withMessage('Plant or crop name is required'),
    body('taskType')
      .isIn(['watering', 'fertilizing', 'sunlight', 'pruning', 'repotting', 'pest_check'])
      .withMessage('Invalid task type'),
    body('title').trim().notEmpty().withMessage('Reminder title is required'),
  ],
  handleValidation,
  createCareSchedule
);
router.post('/sync-plants', syncPlantSchedules);
router.put('/schedules/:id', updateCareSchedule);
router.post('/schedules/:id/complete', completeCareSchedule);
router.delete('/schedules/:id', deleteCareSchedule);

export default router;
