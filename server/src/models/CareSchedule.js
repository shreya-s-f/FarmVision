import mongoose from 'mongoose';

const careScheduleSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    mode: { type: String, enum: ['home_garden', 'agriculture'], default: 'home_garden' },
    plantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Plant', default: null },
    cropZoneId: { type: mongoose.Schema.Types.ObjectId, ref: 'CropZone', default: null },
    targetName: { type: String, required: true, trim: true },
    taskType: {
      type: String,
      enum: ['watering', 'fertilizing', 'sunlight', 'pruning', 'repotting', 'pest_check'],
      required: true,
    },
    title: { type: String, required: true, trim: true },
    frequencyDays: { type: Number, default: 2, min: 1 },
    nextDueDate: { type: Date, required: true, index: true },
    lastCompletedAt: { type: Date, default: null },
    notes: { type: String, trim: true, default: '' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const CareSchedule = mongoose.model('CareSchedule', careScheduleSchema);
