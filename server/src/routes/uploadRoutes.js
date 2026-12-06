import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import { uploadMiddleware } from '../middleware/upload.js';
import { storeUploadedImage } from '../services/uploadService.js';

const router = Router();

router.post('/image', protect, uploadMiddleware.single('image'), async (req, res, next) => {
  try {
    const saved = await storeUploadedImage(req.file);
    res.status(201).json({ success: true, ...saved });
  } catch (err) {
    next(err);
  }
});

export default router;
