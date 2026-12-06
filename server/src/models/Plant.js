import mongoose from 'mongoose';

const plantSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    gardenId: { type: mongoose.Schema.Types.ObjectId, ref: 'Garden', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    species: { type: String, trim: true, default: '' },
    category: {
      type: String,
      enum: ['flowers', 'indoor', 'outdoor', 'herbs', 'vegetables', 'medicinal'],
      default: 'flowers',
    },
    locationLabel: { type: String, trim: true, default: 'Balcony Shelf' },
    potType: {
      type: String,
      enum: ['terracotta', 'ceramic', 'hanging', 'planter_box', 'ground'],
      default: 'terracotta',
    },
    potColor: { type: String, default: '#B86B4B' },
    healthStatus: {
      type: String,
      enum: ['healthy', 'needs_attention', 'critical'],
      default: 'healthy',
    },
    growthStage: {
      type: String,
      enum: ['seedling', 'vegetative', 'budding', 'flowering', 'fruiting', 'mature'],
      default: 'vegetative',
    },
    heightCm: { type: Number, default: 25, min: 0 },
    wateringFrequencyDays: { type: Number, default: 2, min: 1 },
    sunlightNeeds: { type: String, default: 'Moderate morning sun' },
    lastWateredAt: { type: Date, default: Date.now },
    photoUrl: { type: String, default: '' },
    notes: { type: String, trim: true, default: '' },
    position3D: {
      x: { type: Number, default: 0 },
      y: { type: Number, default: 0 },
      z: { type: Number, default: 0 },
    },
  },
  { timestamps: true }
);

export const Plant = mongoose.model('Plant', plantSchema);
