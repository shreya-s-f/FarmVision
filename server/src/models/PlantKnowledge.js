import mongoose from 'mongoose';

const plantKnowledgeSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    category: {
      type: String,
      enum: [
        'flower_gardening',
        'indoor_plants',
        'balcony_gardening',
        'vegetable_cultivation',
        'organic_gardening',
        'plant_diseases',
        'seasonal_planting',
        'fertilizer_guides',
        'watering_techniques',
        'sustainable_farming',
      ],
      required: true,
      index: true,
    },
    summary: { type: String, required: true, trim: true },
    content: { type: String, required: true },
    tags: [{ type: String }],
    readMinutes: { type: Number, default: 4 },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const PlantKnowledge = mongoose.model('PlantKnowledge', plantKnowledgeSchema);
