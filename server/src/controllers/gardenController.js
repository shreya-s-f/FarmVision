import { Garden } from '../models/Garden.js';
import { Plant } from '../models/Plant.js';
import { CareSchedule } from '../models/CareSchedule.js';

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
    const garden = await Garden.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      req.body,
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
    await Plant.deleteMany({ gardenId: garden._id, userId: req.user._id });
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
    const garden = await Garden.findOne({ _id: req.body.gardenId, userId: req.user._id });
    if (!garden) {
      return res.status(404).json({ success: false, message: 'Target garden not found' });
    }

    const existingCount = await Plant.countDocuments({ gardenId: garden._id, userId: req.user._id });
    const col = existingCount % 4;
    const row = Math.floor(existingCount / 4);
    const defaultPos = {
      x: (col - 1.5) * 1.45,
      y: 0,
      z: (row - 0.5) * 1.55,
    };

    const plant = await Plant.create({
      ...req.body,
      userId: req.user._id,
      position3D: req.body.position3D || defaultPos,
    });

    const freq = Number(plant.wateringFrequencyDays) || 2;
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

    res.status(201).json({ success: true, plant });
  } catch (err) {
    next(err);
  }
}

export async function updatePlant(req, res, next) {
  try {
    const plant = await Plant.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      req.body,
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
