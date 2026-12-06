import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 6,
      select: false,
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
    userCategory: {
      type: String,
      enum: ['home_gardener', 'farmer', 'both'],
      default: 'home_gardener',
    },
    activeMode: {
      type: String,
      enum: ['home_garden', 'agriculture'],
      default: 'home_garden',
    },
    location: {
      city: { type: String, trim: true, default: '' },
      country: { type: String, trim: true, default: '' },
      latitude: { type: Number, default: null },
      longitude: { type: Number, default: null },
    },
    preferredGrowingEnvironment: {
      type: String,
      enum: ['balcony', 'indoor', 'terrace', 'outdoor_yard', 'greenhouse', 'open_farm'],
      default: 'balcony',
    },
    profilePhoto: {
      type: String,
      default: '',
    },
    gardeningPreferences: {
      experienceLevel: {
        type: String,
        enum: ['beginner', 'intermediate', 'expert'],
        default: 'beginner',
      },
      favoriteCategories: [{ type: String }],
    },
    agriculturalPreferences: {
      farmScale: { type: String, default: 'smallholder' },
      primaryCrops: [{ type: String }],
      irrigationType: { type: String, default: 'drip' },
    },
    notificationSettings: {
      wateringReminders: { type: Boolean, default: true },
      fertilizerReminders: { type: Boolean, default: true },
      weatherAlerts: { type: Boolean, default: true },
      aiCompletionAlerts: { type: Boolean, default: true },
    },
    themePreference: {
      type: String,
      enum: ['dark', 'light'],
      default: 'dark',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    resetPasswordTokenHash: {
      type: String,
      select: false,
    },
    resetPasswordExpires: {
      type: Date,
      select: false,
    },
  },
  { timestamps: true }
);

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = async function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

userSchema.methods.toSafeJSON = function toSafeJSON() {
  const obj = this.toObject();
  delete obj.password;
  delete obj.resetPasswordTokenHash;
  delete obj.resetPasswordExpires;
  return obj;
};

export const User = mongoose.model('User', userSchema);
