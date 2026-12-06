import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import { uploadMiddleware } from '../middleware/upload.js';
import {
  getDoctorStatus,
  analyzePlant,
  listAnalysisHistory,
  deleteAnalysis,
} from '../controllers/doctorController.js';

const router = Router();
router.use(protect);

router.get('/status', getDoctorStatus);
router.get('/history', listAnalysisHistory);
router.post('/analyze', uploadMiddleware.single('image'), analyzePlant);
router.delete('/:id', deleteAnalysis);

export default router;
