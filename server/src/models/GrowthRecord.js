import mongoose from 'mongoose';

const growthRecordSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    mode: { type: String, enum: ['home_garden', 'agriculture'], default: 'home_garden' },
    plantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Plant', default: null },
    cropZoneId: { type: mongoose.Schema.Types.ObjectId, ref: 'CropZone', default: null },
    targetName: { type: String, required: true, trim: true },
    recordedAt: { type: Date, default: Date.now, index: true },
    heightCm: { type: Number, min: 0, default: null },
    leafCount: { type: Number, min: 0, default: null },
    healthScore: { type: Number, min: 0, max: 100, default: null },
    stage: { type: String, trim: true, default: '' },
    photoUrl: { type: String, default: '' },
    notes: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

export const GrowthRecord = mongoose.model('GrowthRecord', growthRecordSchema);
