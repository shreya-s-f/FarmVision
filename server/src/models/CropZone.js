import mongoose from 'mongoose';

const inspectionSchema = new mongoose.Schema(
  {
    inspectedAt: { type: Date, default: Date.now },
    inspectorNote: { type: String, required: true, trim: true },
    healthScore: { type: Number, min: 0, max: 100, default: 85 },
    moisturePercent: { type: Number, min: 0, max: 100, default: 55 },
    photoUrl: { type: String, default: '' },
  },
  { _id: true }
);

const cropZoneSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    farmId: { type: mongoose.Schema.Types.ObjectId, ref: 'Farm', required: true, index: true },
    zoneName: { type: String, required: true, trim: true, maxlength: 80 },
    fieldLabel: { type: String, trim: true, default: 'Field A' },
    cropName: { type: String, required: true, trim: true, maxlength: 80 },
    cropCategory: {
      type: String,
      enum: ['vegetables', 'flowers', 'grains', 'fruits', 'herbs', 'pulses'],
      default: 'vegetables',
    },
    plantingDate: { type: Date, default: Date.now },
    expectedHarvestDate: { type: Date },
    areaAcres: { type: Number, default: 0.5, min: 0.01 },
    growthStage: {
      type: String,
      enum: ['sowing', 'germination', 'vegetative', 'flowering', 'fruiting', 'harvest_ready'],
      default: 'vegetative',
    },
    healthStatus: {
      type: String,
      enum: ['healthy', 'needs_attention', 'critical'],
      default: 'healthy',
    },
    photoUrl: { type: String, default: '' },
    position3D: {
      x: { type: Number, default: 0 },
      z: { type: Number, default: 0 },
    },
    inspections: [inspectionSchema],
  },
  { timestamps: true }
);

export const CropZone = mongoose.model('CropZone', cropZoneSchema);
