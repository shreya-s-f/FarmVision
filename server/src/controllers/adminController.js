import { User } from '../models/User.js';
import { Garden } from '../models/Garden.js';
import { Plant } from '../models/Plant.js';
import { Farm } from '../models/Farm.js';
import { CropZone } from '../models/CropZone.js';
import { PlantAnalysis } from '../models/PlantAnalysis.js';
import { PlantKnowledge } from '../models/PlantKnowledge.js';
import { Notification } from '../models/Notification.js';

export async function getAdminOverview(_req, res, next) {
  try {
    const [
      totalUsers,
      homeGardeners,
      farmers,
      bothUsers,
      totalGardens,
      totalPlants,
      totalFarms,
      totalZones,
      totalAnalyses,
      analysesBySeverity,
      knowledgeCount,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ userCategory: 'home_gardener' }),
      User.countDocuments({ userCategory: 'farmer' }),
      User.countDocuments({ userCategory: 'both' }),
      Garden.countDocuments(),
      Plant.countDocuments(),
      Farm.countDocuments(),
      CropZone.countDocuments(),
      PlantAnalysis.countDocuments(),
      PlantAnalysis.aggregate([{ $group: { _id: '$severity', count: { $sum: 1 } } }]),
      PlantKnowledge.countDocuments(),
    ]);

    res.json({
      success: true,
      stats: {
        totalUsers,
        homeGardeners,
        farmers,
        bothUsers,
        totalGardens,
        totalPlants,
        totalFarms,
        totalZones,
        totalAnalyses,
        knowledgeCount,
      },
      aiUsageBySeverity: analysesBySeverity.map((s) => ({
        severity: s._id || 'uncertain',
        count: s.count,
      })),
    });
  } catch (err) {
    next(err);
  }
}

export async function listUsers(_req, res, next) {
  try {
    const users = await User.find().sort({ createdAt: -1 }).limit(100).lean();
    res.json({ success: true, users });
  } catch (err) {
    next(err);
  }
}

export async function toggleUserStatus(req, res, next) {
  try {
    if (String(req.params.id) === String(req.user._id)) {
      return res.status(400).json({ success: false, message: 'Cannot deactivate your own admin account' });
    }
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    if (req.body.isActive !== undefined) user.isActive = Boolean(req.body.isActive);
    if (req.body.role && ['user', 'admin'].includes(req.body.role)) user.role = req.body.role;
    await user.save();
    res.json({ success: true, user: user.toSafeJSON() });
  } catch (err) {
    next(err);
  }
}

export async function createKnowledgeArticle(req, res, next) {
  try {
    const slug = `${req.body.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')}-${Date.now().toString(36)}`;
    const article = await PlantKnowledge.create({
      ...req.body,
      slug,
    });
    res.status(201).json({ success: true, article });
  } catch (err) {
    next(err);
  }
}

export async function deleteKnowledgeArticle(req, res, next) {
  try {
    await PlantKnowledge.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Article deleted' });
  } catch (err) {
    next(err);
  }
}

export async function broadcastNotification(req, res, next) {
  try {
    const { title, message } = req.body;
    const users = await User.find({ isActive: true }).select('_id').lean();
    if (users.length > 0) {
      await Notification.insertMany(
        users.map((u) => ({
          userId: u._id,
          type: 'system',
          title,
          message,
        }))
      );
    }
    res.status(201).json({ success: true, deliveredCount: users.length });
  } catch (err) {
    next(err);
  }
}
