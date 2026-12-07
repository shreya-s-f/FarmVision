import { CareSchedule } from '../models/CareSchedule.js';
import { CareLog } from '../models/CareLog.js';
import { Plant } from '../models/Plant.js';
import { CropZone } from '../models/CropZone.js';
import { Notification } from '../models/Notification.js';

export async function listCareSchedules(req, res, next) {
  try {
    const mode = req.query.mode || req.user.activeMode || 'home_garden';
    const schedules = await CareSchedule.find({ userId: req.user._id, mode, isActive: true })
      .sort({ nextDueDate: 1 })
      .lean();

    const now = new Date();
    const startOfToday = new Date(now);
    startOfToday.setHours(0, 0, 0, 0);
    const endOfToday = new Date(startOfToday.getTime() + 86400000 - 1);
    const endOfWeek = new Date(startOfToday.getTime() + 7 * 86400000 - 1);

    const enriched = schedules.map((s) => {
      const due = new Date(s.nextDueDate);
      return {
        ...s,
        isOverdue: due < startOfToday,
        isDueToday: due >= startOfToday && due <= endOfToday,
        isDueThisWeek: due <= endOfWeek,
      };
    });

    // Create missed-task notifications for overdue schedules if not notified today
    const overdue = enriched.filter((s) => s.isOverdue);
    for (const task of overdue.slice(0, 3)) {
      const existingNotif = await Notification.findOne({
        userId: req.user._id,
        type: 'missed_task',
        title: `Missed Care: ${task.title}`,
        createdAt: { $gte: startOfToday },
      });
      if (!existingNotif) {
        await Notification.create({
          userId: req.user._id,
          type: 'missed_task',
          title: `Missed Care: ${task.title}`,
          message: `${task.targetName} is overdue for ${task.taskType}.`,
          actionUrl: '/care-planner',
        });
      }
    }

    const logs = await CareLog.find({ userId: req.user._id })
      .sort({ completedAt: -1 })
      .limit(30)
      .lean();
    res.json({ success: true, schedules: enriched, logs });
  } catch (err) {
    next(err);
  }
}

export async function createCareSchedule(req, res, next) {
  try {
    const mode = req.body.mode === 'agriculture' ? 'agriculture' : 'home_garden';
    const schedule = await CareSchedule.create({
      userId: req.user._id,
      mode,
      plantId: req.body.plantId || null,
      cropZoneId: req.body.cropZoneId || null,
      targetName: req.body.targetName,
      taskType: req.body.taskType,
      title: req.body.title,
      frequencyDays: Math.max(1, Number(req.body.frequencyDays) || 2),
      nextDueDate: req.body.nextDueDate ? new Date(`${req.body.nextDueDate}T09:00:00`) : new Date(),
      notes: req.body.notes || '',
    });
    res.status(201).json({ success: true, schedule });
  } catch (err) {
    next(err);
  }
}

export async function updateCareSchedule(req, res, next) {
  try {
    const updates = {};
    for (const key of [
      'targetName',
      'taskType',
      'title',
      'frequencyDays',
      'notes',
      'plantId',
      'cropZoneId',
      'isActive',
    ]) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }
    if (req.body.nextDueDate) {
      updates.nextDueDate = new Date(`${String(req.body.nextDueDate).slice(0, 10)}T09:00:00`);
    }
    if (updates.frequencyDays !== undefined) {
      updates.frequencyDays = Math.max(1, Number(updates.frequencyDays) || 2);
    }

    const schedule = await CareSchedule.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      updates,
      { new: true, runValidators: true }
    );
    if (!schedule) {
      return res.status(404).json({ success: false, message: 'Care schedule not found' });
    }
    res.json({ success: true, schedule });
  } catch (err) {
    next(err);
  }
}

export async function syncPlantSchedules(req, res, next) {
  try {
    const mode = req.body.mode === 'agriculture' ? 'agriculture' : 'home_garden';
    let createdCount = 0;

    if (mode === 'home_garden') {
      const plants = await Plant.find({ userId: req.user._id }).lean();
      for (const plant of plants) {
        const exists = await CareSchedule.exists({
          userId: req.user._id,
          plantId: plant._id,
          isActive: true,
        });
        if (!exists) {
          const freq = Math.max(1, Number(plant.wateringFrequencyDays) || 2);
          await CareSchedule.create({
            userId: req.user._id,
            mode: 'home_garden',
            plantId: plant._id,
            targetName: plant.name,
            taskType: 'watering',
            title: `Water ${plant.name}`,
            frequencyDays: freq,
            nextDueDate: new Date(Date.now() + freq * 86400000),
          });
          createdCount += 1;
        }
      }
    } else {
      const zones = await CropZone.find({ userId: req.user._id }).lean();
      for (const zone of zones) {
        const exists = await CareSchedule.exists({
          userId: req.user._id,
          cropZoneId: zone._id,
          isActive: true,
        });
        if (!exists) {
          await CareSchedule.create({
            userId: req.user._id,
            mode: 'agriculture',
            cropZoneId: zone._id,
            targetName: `${zone.cropName} (${zone.zoneName})`,
            taskType: 'watering',
            title: `Irrigate ${zone.zoneName}`,
            frequencyDays: 2,
            nextDueDate: new Date(Date.now() + 2 * 86400000),
          });
          createdCount += 1;
        }
      }
    }

    res.json({ success: true, createdCount });
  } catch (err) {
    next(err);
  }
}

export async function completeCareSchedule(req, res, next) {
  try {
    const schedule = await CareSchedule.findOne({ _id: req.params.id, userId: req.user._id });
    if (!schedule) {
      return res.status(404).json({ success: false, message: 'Care schedule not found' });
    }

    const now = new Date();
    const log = await CareLog.create({
      userId: req.user._id,
      scheduleId: schedule._id,
      plantId: schedule.plantId,
      cropZoneId: schedule.cropZoneId,
      targetName: schedule.targetName,
      taskType: schedule.taskType,
      completedAt: now,
      notes: req.body.notes || '',
    });

    const nextDue = new Date(now.getTime() + (schedule.frequencyDays || 2) * 86400000);
    schedule.lastCompletedAt = now;
    schedule.nextDueDate = nextDue;
    await schedule.save();

    if (schedule.plantId && schedule.taskType === 'watering') {
      await Plant.findOneAndUpdate(
        { _id: schedule.plantId, userId: req.user._id },
        { lastWateredAt: now }
      );
    }

    res.json({ success: true, schedule, log });
  } catch (err) {
    next(err);
  }
}

export async function deleteCareSchedule(req, res, next) {
  try {
    const deleted = await CareSchedule.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Care schedule not found' });
    }
    res.json({ success: true, message: 'Reminder deleted' });
  } catch (err) {
    next(err);
  }
}
