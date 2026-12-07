import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import { uploadMiddleware } from '../middleware/upload.js';
import {
  getDoctorStatus,
  analyzePlant,
  askPlantAssistant,
  listAnalysisHistory,
  deleteAnalysis,
} from '../controllers/doctorController.js';

const router = Router();
router.use(protect);

router.get('/status', getDoctorStatus);
router.get('/history', listAnalysisHistory);
router.post('/analyze', uploadMiddleware.single('image'), analyzePlant);
router.post('/ask', askPlantAssistant);
router.delete('/:id', deleteAnalysis);

export default router;
