import { CareSchedule } from '../models/CareSchedule.js';
import { CareLog } from '../models/CareLog.js';
import { Plant } from '../models/Plant.js';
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

    const enriched = schedules.map((s) => ({
      ...s,
      isOverdue: new Date(s.nextDueDate) < startOfToday,
      isDueToday:
        new Date(s.nextDueDate) >= startOfToday &&
        new Date(s.nextDueDate) <= new Date(startOfToday.getTime() + 86400000 - 1),
    }));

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

    const logs = await CareLog.find({ userId: req.user._id }).sort({ completedAt: -1 }).limit(25).lean();
    res.json({ success: true, schedules: enriched, logs });
  } catch (err) {
    next(err);
  }
}

export async function createCareSchedule(req, res, next) {
  try {
    const schedule = await CareSchedule.create({
      ...req.body,
      userId: req.user._id,
      nextDueDate: req.body.nextDueDate ? new Date(req.body.nextDueDate) : new Date(),
    });
    res.status(201).json({ success: true, schedule });
  } catch (err) {
    next(err);
  }
}

export async function updateCareSchedule(req, res, next) {
  try {
    const schedule = await CareSchedule.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      req.body,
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
