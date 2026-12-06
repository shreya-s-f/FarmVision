import { Router } from 'express';
import { body } from 'express-validator';
import { protect } from '../middleware/auth.js';
import { handleValidation } from '../middleware/validate.js';
import {
  listFarms,
  createFarm,
  updateFarm,
  deleteFarm,
  listCropZones,
  createCropZone,
  updateCropZone,
  deleteCropZone,
  addCropInspection,
} from '../controllers/farmController.js';

const router = Router();
router.use(protect);

router.get('/', listFarms);
router.post(
  '/',
  [body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Farm name is required')],
  handleValidation,
  createFarm
);
router.put('/:id', updateFarm);
router.delete('/:id', deleteFarm);

router.get('/zones', listCropZones);
router.post(
  '/zones',
  [
    body('farmId').notEmpty().withMessage('Farm ID is required'),
    body('zoneName').trim().isLength({ min: 1, max: 80 }).withMessage('Zone name is required'),
    body('cropName').trim().isLength({ min: 1, max: 80 }).withMessage('Crop name is required'),
  ],
  handleValidation,
  createCropZone
);
router.put('/zones/:id', updateCropZone);
router.delete('/zones/:id', deleteCropZone);
router.post(
  '/zones/:id/inspections',
  [body('inspectorNote').trim().isLength({ min: 2 }).withMessage('Inspection note is required')],
  handleValidation,
  addCropInspection
);

export default router;
