import mongoose from 'mongoose';

const careLogSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    scheduleId: { type: mongoose.Schema.Types.ObjectId, ref: 'CareSchedule', default: null },
    plantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Plant', default: null },
    cropZoneId: { type: mongoose.Schema.Types.ObjectId, ref: 'CropZone', default: null },
    targetName: { type: String, required: true },
    taskType: {
      type: String,
      enum: ['watering', 'fertilizing', 'sunlight', 'pruning', 'repotting', 'pest_check'],
      required: true,
    },
    completedAt: { type: Date, default: Date.now, index: true },
    notes: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

export const CareLog = mongoose.model('CareLog', careLogSchema);
