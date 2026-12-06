import { Router } from 'express';
import { body } from 'express-validator';
import { protect } from '../middleware/auth.js';
import { handleValidation } from '../middleware/validate.js';
import {
  listGardens,
  createGarden,
  updateGarden,
  deleteGarden,
  listPlants,
  createPlant,
  updatePlant,
  deletePlant,
} from '../controllers/gardenController.js';

const router = Router();
router.use(protect);

router.get('/', listGardens);
router.post(
  '/',
  [body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Garden name is required')],
  handleValidation,
  createGarden
);
router.put('/:id', updateGarden);
router.delete('/:id', deleteGarden);

router.get('/plants', listPlants);
router.post(
  '/plants',
  [
    body('gardenId').notEmpty().withMessage('Garden ID is required'),
    body('name').trim().isLength({ min: 1, max: 80 }).withMessage('Plant name is required'),
  ],
  handleValidation,
  createPlant
);
router.put('/plants/:id', updatePlant);
router.delete('/plants/:id', deletePlant);

export default router;
