import mongoose from 'mongoose';

const farmSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    farmType: {
      type: String,
      enum: ['open_field', 'greenhouse', 'polyhouse', 'orchard', 'mixed'],
      default: 'open_field',
    },
    areaAcres: { type: Number, default: 2, min: 0.01 },
    locationName: { type: String, trim: true, default: '' },
    soilType: { type: String, trim: true, default: 'Loamy' },
    irrigationMethod: { type: String, trim: true, default: 'Drip Irrigation' },
    description: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

export const Farm = mongoose.model('Farm', farmSchema);
