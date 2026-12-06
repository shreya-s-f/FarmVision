import { GrowthRecord } from '../models/GrowthRecord.js';
import { CareLog } from '../models/CareLog.js';
import { CareSchedule } from '../models/CareSchedule.js';
import { Plant } from '../models/Plant.js';
import { CropZone } from '../models/CropZone.js';
import { PlantAnalysis } from '../models/PlantAnalysis.js';

export async function getAnalytics(req, res, next) {
  try {
    const userId = req.user._id;
    const mode = req.query.mode || req.user.activeMode || 'home_garden';
    const rangeDays = req.query.range === 'monthly' ? 30 : 7;
    const since = new Date(Date.now() - rangeDays * 86400000);

    const [records, careLogs, schedules, plants, zones, analyses] = await Promise.all([
      GrowthRecord.find({ userId, mode }).sort({ recordedAt: 1 }).lean(),
      CareLog.find({ userId, completedAt: { $gte: since } }).sort({ completedAt: 1 }).lean(),
      CareSchedule.find({ userId, mode, isActive: true }).lean(),
      Plant.find({ userId }).lean(),
      CropZone.find({ userId }).lean(),
      PlantAnalysis.find({ userId, mode }).lean(),
    ]);

    // Aggregate care activity by date (real logs only)
    const activityMap = new Map();
    for (const log of careLogs) {
      const dayKey = new Date(log.completedAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });
      if (!activityMap.has(dayKey)) {
        activityMap.set(dayKey, { date: dayKey, watering: 0, otherCare: 0, total: 0 });
      }
      const bucket = activityMap.get(dayKey);
      if (log.taskType === 'watering') bucket.watering += 1;
      else bucket.otherCare += 1;
      bucket.total += 1;
    }

    // Plant or crop comparison (from real registered records)
    const comparison =
      mode === 'home_garden'
        ? plants.map((p) => ({
            name: p.name,
            heightCm: p.heightCm || 0,
            wateringDays: p.wateringFrequencyDays || 0,
            status: p.healthStatus,
          }))
        : zones.map((z) => ({
            name: `${z.cropName} (${z.zoneName})`,
            areaAcres: z.areaAcres || 0,
            inspections: z.inspections?.length || 0,
            latestScore: z.inspections?.[0]?.healthScore ?? null,
            status: z.healthStatus,
          }));

    const aiSeverityCounts = ['low', 'moderate', 'high', 'uncertain'].map((sev) => ({
      severity: sev,
      count: analyses.filter((a) => a.severity === sev).length,
    }));

    const completedCount = careLogs.length;
    const activeScheduleCount = schedules.length;

    res.json({
      success: true,
      mode,
      range: rangeDays === 30 ? 'monthly' : 'weekly',
      summary: {
        totalRecords: records.length,
        completedCareTasks: completedCount,
        activeSchedules: activeScheduleCount,
        aiReportsCount: analyses.length,
      },
      records,
      careActivitySeries: Array.from(activityMap.values()),
      comparison,
      aiSeverityCounts,
    });
  } catch (err) {
    next(err);
  }
}

export async function createGrowthRecord(req, res, next) {
  try {
    const record = await GrowthRecord.create({
      ...req.body,
      userId: req.user._id,
      recordedAt: req.body.recordedAt ? new Date(req.body.recordedAt) : new Date(),
    });

    if (req.body.plantId && req.body.heightCm !== undefined && req.body.heightCm !== null) {
      await Plant.findOneAndUpdate(
        { _id: req.body.plantId, userId: req.user._id },
        { heightCm: Number(req.body.heightCm) }
      );
    }

    res.status(201).json({ success: true, record });
  } catch (err) {
    next(err);
  }
}

export async function deleteGrowthRecord(req, res, next) {
  try {
    const deleted = await GrowthRecord.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Growth record not found' });
    }
    res.json({ success: true, message: 'Growth record deleted' });
  } catch (err) {
    next(err);
  }
}
