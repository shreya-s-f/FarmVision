import { Router } from 'express';
import { body } from 'express-validator';
import { protect, requireAdmin } from '../middleware/auth.js';
import { handleValidation } from '../middleware/validate.js';
import {
  getAdminOverview,
  listUsers,
  toggleUserStatus,
  createKnowledgeArticle,
  deleteKnowledgeArticle,
  broadcastNotification,
} from '../controllers/adminController.js';

const router = Router();
router.use(protect, requireAdmin);

router.get('/overview', getAdminOverview);
router.get('/users', listUsers);
router.patch('/users/:id/status', toggleUserStatus);
router.post(
  '/knowledge',
  [
    body('title').trim().isLength({ min: 3 }).withMessage('Title required'),
    body('category').notEmpty().withMessage('Category required'),
    body('summary').trim().notEmpty().withMessage('Summary required'),
    body('content').trim().notEmpty().withMessage('Content required'),
  ],
  handleValidation,
  createKnowledgeArticle
);
router.delete('/knowledge/:id', deleteKnowledgeArticle);
router.post(
  '/notifications/broadcast',
  [
    body('title').trim().notEmpty().withMessage('Notification title required'),
    body('message').trim().notEmpty().withMessage('Notification message required'),
  ],
  handleValidation,
  broadcastNotification
);

export default router;
