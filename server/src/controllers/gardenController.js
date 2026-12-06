import { Garden } from '../models/Garden.js';
import { Plant } from '../models/Plant.js';
import { CareSchedule } from '../models/CareSchedule.js';
import { CareLog } from '../models/CareLog.js';

const VALID_GARDEN_ENVS = new Set([
  'balcony',
  'indoor',
  'terrace',
  'outdoor_yard',
  'kitchen_garden',
]);

export async function listGardens(req, res, next) {
  try {
    const gardens = await Garden.find({ userId: req.user._id }).sort({ createdAt: -1 }).lean();
    const plants = await Plant.find({ userId: req.user._id }).lean();

    const enriched = gardens.map((g) => ({
      ...g,
      plantCount: plants.filter((p) => String(p.gardenId) === String(g._id)).length,
    }));

    res.json({ success: true, gardens: enriched });
  } catch (err) {
    next(err);
  }
}

export async function createGarden(req, res, next) {
  try {
    const { name, environmentType, sunlightLevel, dimensions, description } = req.body;
    const garden = await Garden.create({
      userId: req.user._id,
      name,
      environmentType,
      sunlightLevel,
      dimensions,
      description,
    });
    res.status(201).json({ success: true, garden });
  } catch (err) {
    next(err);
  }
}

export async function updateGarden(req, res, next) {
  try {
    const allowed = {};
    for (const key of ['name', 'environmentType', 'sunlightLevel', 'dimensions', 'description']) {
      if (req.body[key] !== undefined) allowed[key] = req.body[key];
    }
    const garden = await Garden.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      allowed,
      { new: true, runValidators: true }
    );
    if (!garden) {
      return res.status(404).json({ success: false, message: 'Garden not found' });
    }
    res.json({ success: true, garden });
  } catch (err) {
    next(err);
  }
}

export async function deleteGarden(req, res, next) {
  try {
    const garden = await Garden.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!garden) {
      return res.status(404).json({ success: false, message: 'Garden not found' });
    }
    const plants = await Plant.find({ gardenId: garden._id, userId: req.user._id }).select('_id');
    const plantIds = plants.map((p) => p._id);
    await Promise.all([
      Plant.deleteMany({ gardenId: garden._id, userId: req.user._id }),
      CareSchedule.deleteMany({ plantId: { $in: plantIds }, userId: req.user._id }),
    ]);
    res.json({ success: true, message: 'Garden and its plants deleted' });
  } catch (err) {
    next(err);
  }
}

export async function listPlants(req, res, next) {
  try {
    const filter = { userId: req.user._id };
    if (req.query.gardenId) filter.gardenId = req.query.gardenId;
    if (req.query.category) filter.category = req.query.category;
    if (req.query.healthStatus) filter.healthStatus = req.query.healthStatus;
    if (req.query.search) {
      filter.$or = [
        { name: { $regex: req.query.search, $options: 'i' } },
        { species: { $regex: req.query.search, $options: 'i' } },
        { locationLabel: { $regex: req.query.search, $options: 'i' } },
      ];
    }

    const plants = await Plant.find(filter).sort({ createdAt: -1 }).lean();
    res.json({ success: true, plants });
  } catch (err) {
    next(err);
  }
}

export async function createPlant(req, res, next) {
  try {
    let garden = null;
    if (req.body.gardenId) {
      garden = await Garden.findOne({ _id: req.body.gardenId, userId: req.user._id });
      if (!garden) {
        return res.status(404).json({ success: false, message: 'Target garden not found' });
      }
    } else {
      garden = await Garden.findOne({ userId: req.user._id }).sort({ createdAt: 1 });
      if (!garden) {
        const preferredEnv = VALID_GARDEN_ENVS.has(req.user.preferredGrowingEnvironment)
          ? req.user.preferredGrowingEnvironment
          : 'balcony';
        garden = await Garden.create({
          userId: req.user._id,
          name: (req.body.gardenName || '').trim() || 'My Home Garden',
          environmentType: preferredEnv,
        });
      }
    }

    const existingCount = await Plant.countDocuments({ gardenId: garden._id, userId: req.user._id });
    const col = existingCount % 4;
    const row = Math.floor(existingCount / 4);
    const defaultPos = {
      x: (col - 1.5) * 1.45,
      y: 0,
      z: (row - 0.5) * 1.55,
    };

    const plantData = {
      userId: req.user._id,
      gardenId: garden._id,
      name: req.body.name,
      species: req.body.species || '',
      category: req.body.category || 'flowers',
      locationLabel: req.body.locationLabel || 'Balcony Shelf',
      potType: req.body.potType || 'terracotta',
      potColor: req.body.potColor || '#B86B4B',
      healthStatus: req.body.healthStatus || 'healthy',
      growthStage: req.body.growthStage || 'vegetative',
      heightCm: req.body.heightCm !== undefined ? Number(req.body.heightCm) : 25,
      wateringFrequencyDays:
        req.body.wateringFrequencyDays !== undefined ? Number(req.body.wateringFrequencyDays) : 2,
      sunlightNeeds: req.body.sunlightNeeds || 'Moderate morning sun',
      photoUrl: req.body.photoUrl || '',
      notes: req.body.notes || '',
      position3D: req.body.position3D || defaultPos,
    };

    const plant = await Plant.create(plantData);

    const freq = Math.max(1, Number(plant.wateringFrequencyDays) || 2);
    const nextDue = new Date(Date.now() + freq * 24 * 60 * 60 * 1000);
    await CareSchedule.create({
      userId: req.user._id,
      mode: 'home_garden',
      plantId: plant._id,
      targetName: plant.name,
      taskType: 'watering',
      title: `Water ${plant.name}`,
      frequencyDays: freq,
      nextDueDate: nextDue,
    });

    res.status(201).json({ success: true, plant, garden });
  } catch (err) {
    next(err);
  }
}

export async function updatePlant(req, res, next) {
  try {
    const allowedFields = [
      'gardenId',
      'name',
      'species',
      'category',
      'locationLabel',
      'potType',
      'potColor',
      'healthStatus',
      'growthStage',
      'heightCm',
      'wateringFrequencyDays',
      'sunlightNeeds',
      'lastWateredAt',
      'photoUrl',
      'notes',
      'position3D',
    ];
    const updates = {};
    for (const key of allowedFields) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }

    if (updates.gardenId) {
      const targetGarden = await Garden.findOne({ _id: updates.gardenId, userId: req.user._id });
      if (!targetGarden) {
        return res.status(404).json({ success: false, message: 'Target garden not found' });
      }
    }

    const plant = await Plant.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      updates,
      { new: true, runValidators: true }
    );
    if (!plant) {
      return res.status(404).json({ success: false, message: 'Plant not found' });
    }
    res.json({ success: true, plant });
  } catch (err) {
    next(err);
  }
}

export async function waterPlantNow(req, res, next) {
  try {
    const now = new Date();
    const plant = await Plant.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { lastWateredAt: now },
      { new: true }
    );
    if (!plant) {
      return res.status(404).json({ success: false, message: 'Plant not found' });
    }

    await CareLog.create({
      userId: req.user._id,
      plantId: plant._id,
      targetName: plant.name,
      taskType: 'watering',
      completedAt: now,
      notes: 'Watered from My Garden',
    });

    const freq = Math.max(1, Number(plant.wateringFrequencyDays) || 2);
    const nextDue = new Date(now.getTime() + freq * 24 * 60 * 60 * 1000);
    await CareSchedule.updateMany(
      { plantId: plant._id, userId: req.user._id, taskType: 'watering', isActive: true },
      { lastCompletedAt: now, nextDueDate: nextDue }
    );

    res.json({ success: true, plant });
  } catch (err) {
    next(err);
  }
}

export async function deletePlant(req, res, next) {
  try {
    const plant = await Plant.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!plant) {
      return res.status(404).json({ success: false, message: 'Plant not found' });
    }
    await CareSchedule.deleteMany({ plantId: plant._id, userId: req.user._id });
    res.json({ success: true, message: 'Plant removed' });
  } catch (err) {
    next(err);
  }
}
