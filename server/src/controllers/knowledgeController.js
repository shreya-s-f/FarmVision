import { PlantKnowledge } from '../models/PlantKnowledge.js';
import { DEFAULT_KNOWLEDGE_ARTICLES } from '../data/knowledgeSeed.js';

export async function ensureKnowledgeSeeded() {
  const count = await PlantKnowledge.countDocuments();
  if (count === 0) {
    await PlantKnowledge.insertMany(DEFAULT_KNOWLEDGE_ARTICLES);
  }
}

export async function listKnowledge(req, res, next) {
  try {
    await ensureKnowledgeSeeded();

    const filter = { isPublished: true };
    if (req.query.category) filter.category = req.query.category;
    if (req.query.search) {
      filter.$or = [
        { title: { $regex: req.query.search, $options: 'i' } },
        { summary: { $regex: req.query.search, $options: 'i' } },
        { tags: { $regex: req.query.search, $options: 'i' } },
      ];
    }

    const articles = await PlantKnowledge.find(filter).sort({ createdAt: -1 }).lean();
    res.json({ success: true, articles });
  } catch (err) {
    next(err);
  }
}
