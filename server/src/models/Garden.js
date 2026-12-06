import mongoose from 'mongoose';

const gardenSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    environmentType: {
      type: String,
      enum: ['balcony', 'indoor', 'terrace', 'outdoor_yard', 'kitchen_garden'],
      default: 'balcony',
    },
    sunlightLevel: {
      type: String,
      enum: ['full_sun', 'partial_sun', 'shade', 'indirect_light'],
      default: 'partial_sun',
    },
    dimensions: {
      width: { type: Number, default: 6 },
      depth: { type: Number, default: 4 },
    },
    description: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

export const Garden = mongoose.model('Garden', gardenSchema);
