import { Farm } from '../models/Farm.js';
import { CropZone } from '../models/CropZone.js';
import { CareSchedule } from '../models/CareSchedule.js';

export async function listFarms(req, res, next) {
  try {
    const farms = await Farm.find({ userId: req.user._id }).sort({ createdAt: -1 }).lean();
    const zones = await CropZone.find({ userId: req.user._id }).lean();

    const enriched = farms.map((f) => ({
      ...f,
      zoneCount: zones.filter((z) => String(z.farmId) === String(f._id)).length,
    }));

    res.json({ success: true, farms: enriched });
  } catch (err) {
    next(err);
  }
}

export async function createFarm(req, res, next) {
  try {
    const farm = await Farm.create({ ...req.body, userId: req.user._id });
    res.status(201).json({ success: true, farm });
  } catch (err) {
    next(err);
  }
}

export async function updateFarm(req, res, next) {
  try {
    const farm = await Farm.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!farm) {
      return res.status(404).json({ success: false, message: 'Farm not found' });
    }
    res.json({ success: true, farm });
  } catch (err) {
    next(err);
  }
}

export async function deleteFarm(req, res, next) {
  try {
    const farm = await Farm.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!farm) {
      return res.status(404).json({ success: false, message: 'Farm not found' });
    }
    await CropZone.deleteMany({ farmId: farm._id, userId: req.user._id });
    res.json({ success: true, message: 'Farm and crop zones deleted' });
  } catch (err) {
    next(err);
  }
}

export async function listCropZones(req, res, next) {
  try {
    const filter = { userId: req.user._id };
    if (req.query.farmId) filter.farmId = req.query.farmId;
    if (req.query.cropCategory) filter.cropCategory = req.query.cropCategory;
    if (req.query.healthStatus) filter.healthStatus = req.query.healthStatus;
    if (req.query.search) {
      filter.$or = [
        { zoneName: { $regex: req.query.search, $options: 'i' } },
        { cropName: { $regex: req.query.search, $options: 'i' } },
        { fieldLabel: { $regex: req.query.search, $options: 'i' } },
      ];
    }

    const zones = await CropZone.find(filter).sort({ createdAt: -1 }).lean();
    res.json({ success: true, zones });
  } catch (err) {
    next(err);
  }
}

export async function createCropZone(req, res, next) {
  try {
    let farm = null;
    if (req.body.farmId) {
      farm = await Farm.findOne({ _id: req.body.farmId, userId: req.user._id });
      if (!farm) {
        return res.status(404).json({ success: false, message: 'Target farm not found' });
      }
    } else {
      farm = await Farm.findOne({ userId: req.user._id }).sort({ createdAt: 1 });
      if (!farm) {
        farm = await Farm.create({
          userId: req.user._id,
          name: 'My Farm',
          farmType: 'open_field',
        });
      }
    }

    const count = await CropZone.countDocuments({ farmId: farm._id, userId: req.user._id });
    const col = count % 3;
    const row = Math.floor(count / 3);
    const defaultPos = {
      x: (col - 1) * 2.8,
      z: (row - 0.5) * 2.6,
    };

    const zone = await CropZone.create({
      ...req.body,
      farmId: farm._id,
      userId: req.user._id,
      position3D: req.body.position3D || defaultPos,
    });

    await CareSchedule.create({
      userId: req.user._id,
      mode: 'agriculture',
      cropZoneId: zone._id,
      targetName: `${zone.cropName} (${zone.zoneName})`,
      taskType: 'watering',
      title: `Irrigate ${zone.zoneName}`,
      frequencyDays: 2,
      nextDueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
    });

    res.status(201).json({ success: true, zone });
  } catch (err) {
    next(err);
  }
}

export async function updateCropZone(req, res, next) {
  try {
    const zone = await CropZone.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!zone) {
      return res.status(404).json({ success: false, message: 'Crop zone not found' });
    }
    res.json({ success: true, zone });
  } catch (err) {
    next(err);
  }
}

export async function deleteCropZone(req, res, next) {
  try {
    const zone = await CropZone.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!zone) {
      return res.status(404).json({ success: false, message: 'Crop zone not found' });
    }
    await CareSchedule.deleteMany({ cropZoneId: zone._id, userId: req.user._id });
    res.json({ success: true, message: 'Crop zone deleted' });
  } catch (err) {
    next(err);
  }
}

export async function addCropInspection(req, res, next) {
  try {
    const zone = await CropZone.findOne({ _id: req.params.id, userId: req.user._id });
    if (!zone) {
      return res.status(404).json({ success: false, message: 'Crop zone not found' });
    }

    zone.inspections.unshift({
      inspectorNote: req.body.inspectorNote,
      healthScore: Number(req.body.healthScore ?? 85),
      moisturePercent: Number(req.body.moisturePercent ?? 55),
      photoUrl: req.body.photoUrl || '',
    });

    if (req.body.healthScore !== undefined) {
      const score = Number(req.body.healthScore);
      zone.healthStatus = score >= 75 ? 'healthy' : score >= 45 ? 'needs_attention' : 'critical';
    }

    await zone.save();
    res.status(201).json({ success: true, zone });
  } catch (err) {
    next(err);
  }
}
