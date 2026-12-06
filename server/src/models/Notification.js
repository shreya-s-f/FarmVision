import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: {
      type: String,
      enum: ['watering', 'fertilizer', 'health_alert', 'ai_complete', 'missed_task', 'weather', 'system'],
      default: 'system',
    },
    title: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    isRead: { type: Boolean, default: false, index: true },
    actionUrl: { type: String, default: '' },
  },
  { timestamps: true }
);

export const Notification = mongoose.model('Notification', notificationSchema);
