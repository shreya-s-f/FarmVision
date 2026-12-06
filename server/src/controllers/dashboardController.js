import { Garden } from '../models/Garden.js';
import { Plant } from '../models/Plant.js';
import { Farm } from '../models/Farm.js';
import { CropZone } from '../models/CropZone.js';
import { CareSchedule } from '../models/CareSchedule.js';
import { CareLog } from '../models/CareLog.js';
import { PlantAnalysis } from '../models/PlantAnalysis.js';
import { GrowthRecord } from '../models/GrowthRecord.js';
import { Notification } from '../models/Notification.js';

export async function getDashboardSummary(req, res, next) {
  try {
    const userId = req.user._id;
    const mode =
      req.query.mode === 'agriculture' || req.query.mode === 'home_garden'
        ? req.query.mode
        : req.user.activeMode || 'home_garden';

    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    const [
      gardensCount,
      farmsCount,
      plants,
      cropZones,
      dueSchedules,
      recentAnalyses,
      unreadNotifications,
      recentGrowth,
      recentCareLogs,
    ] = await Promise.all([
      Garden.countDocuments({ userId }),
      Farm.countDocuments({ userId }),
      Plant.find({ userId }).sort({ updatedAt: -1 }).lean(),
      CropZone.find({ userId }).sort({ updatedAt: -1 }).lean(),
      CareSchedule.find({
        userId,
        mode,
        isActive: true,
        nextDueDate: { $lte: endOfToday },
      })
        .sort({ nextDueDate: 1 })
        .limit(8)
        .lean(),
      PlantAnalysis.find({ userId, mode }).sort({ createdAt: -1 }).limit(3).lean(),
      Notification.countDocuments({ userId, isRead: false }),
      GrowthRecord.find({ userId, mode }).sort({ recordedAt: 1 }).limit(12).lean(),
      CareLog.find({ userId }).sort({ completedAt: -1 }).limit(14).lean(),
    ]);

    const items = mode === 'home_garden' ? plants : cropZones;
    const totalCount = items.length;
    const healthyCount = items.filter((item) => item.healthStatus === 'healthy').length;
    const attentionCount = items.filter((item) => item.healthStatus !== 'healthy').length;
    const wateringDueCount = dueSchedules.filter((s) => s.taskType === 'watering').length;

    const growthSeries = recentGrowth.map((g) => ({
      date: new Date(g.recordedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      heightCm: g.heightCm ?? 0,
      healthScore: g.healthScore ?? 0,
      name: g.targetName,
    }));

    const healthBreakdown = [
      { name: 'Healthy', value: healthyCount },
      { name: 'Needs Attention', value: items.filter((i) => i.healthStatus === 'needs_attention').length },
      { name: 'Critical', value: items.filter((i) => i.healthStatus === 'critical').length },
    ];

    res.json({
      success: true,
      mode,
      stats: {
        spacesCount: mode === 'home_garden' ? gardensCount : farmsCount,
        totalEntities: totalCount,
        healthyCount,
        attentionCount,
        wateringDueCount,
        unreadNotifications,
      },
      todaysTasks: dueSchedules,
      recentAnalyses,
      recentCareLogs: recentCareLogs.slice(0, 5),
      growthSeries,
      healthBreakdown,
      previewItems: items.slice(0, 6),
    });
  } catch (err) {
    next(err);
  }
}
