import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';

function signToken(user) {
  return jwt.sign({ id: user._id.toString(), role: user.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
}

function normalizeLocation(location) {
  if (!location) return { city: '', country: '' };
  if (typeof location === 'string') {
    const parts = location.split(',').map((s) => s.trim());
    return { city: parts[0] || '', country: parts[1] || '' };
  }
  return {
    city: location.city || '',
    country: location.country || '',
    latitude: typeof location.latitude === 'number' ? location.latitude : null,
    longitude: typeof location.longitude === 'number' ? location.longitude : null,
  };
}

export async function register(req, res, next) {
  try {
    const {
      fullName,
      email,
      password,
      userCategory = 'home_gardener',
      location,
      preferredGrowingEnvironment = 'balcony',
    } = req.body;

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists' });
    }

    const activeMode = userCategory === 'farmer' ? 'agriculture' : 'home_garden';

    const user = await User.create({
      fullName,
      email: email.toLowerCase(),
      password,
      userCategory,
      activeMode,
      location: normalizeLocation(location),
      preferredGrowingEnvironment,
    });

    const token = signToken(user);
    res.status(201).json({
      success: true,
      token,
      user: user.toSafeJSON(),
    });
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    if (!user.isActive) {
      return res.status(403).json({ success: false, message: 'Account is deactivated' });
    }

    const token = signToken(user);
    res.json({
      success: true,
      token,
      user: user.toSafeJSON(),
    });
  } catch (err) {
    next(err);
  }
}

export function logout(_req, res) {
  res.json({ success: true, message: 'Logged out successfully' });
}

export async function getMe(req, res) {
  res.json({ success: true, user: req.user.toSafeJSON() });
}

export async function forgotPassword(req, res, next) {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      return res.json({
        success: true,
        message: 'If an account matches that email, a password reset token has been generated.',
      });
    }

    const rawToken = crypto.randomBytes(24).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');

    user.resetPasswordTokenHash = tokenHash;
    user.resetPasswordExpires = new Date(Date.now() + 30 * 60 * 1000);
    await user.save({ validateBeforeSave: false });

    const payload = {
      success: true,
      message: 'Password reset instructions have been prepared.',
    };

    if (env.nodeEnv !== 'production') {
      payload.devResetToken = rawToken;
    }

    res.json(payload);
  } catch (err) {
    next(err);
  }
}

export async function resetPassword(req, res, next) {
  try {
    const { token, newPassword } = req.body;
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

    const user = await User.findOne({
      resetPasswordTokenHash: tokenHash,
      resetPasswordExpires: { $gt: new Date() },
    }).select('+resetPasswordTokenHash +resetPasswordExpires +password');

    if (!user) {
      return res.status(400).json({ success: false, message: 'Reset token is invalid or expired' });
    }

    user.password = newPassword;
    user.resetPasswordTokenHash = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    res.json({ success: true, message: 'Password has been reset successfully' });
  } catch (err) {
    next(err);
  }
}

export async function updateProfile(req, res, next) {
  try {
    const allowedFields = [
      'fullName',
      'userCategory',
      'activeMode',
      'preferredGrowingEnvironment',
      'profilePhoto',
      'gardeningPreferences',
      'agriculturalPreferences',
      'notificationSettings',
      'themePreference',
    ];

    for (const key of allowedFields) {
      if (req.body[key] !== undefined) {
        req.user[key] = req.body[key];
      }
    }

    if (req.body.location !== undefined) {
      req.user.location = normalizeLocation(req.body.location);
    }

    await req.user.save();
    res.json({ success: true, user: req.user.toSafeJSON() });
  } catch (err) {
    next(err);
  }
}

export async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+password');

    if (!(await user.comparePassword(currentPassword))) {
      return res.status(400).json({ success: false, message: 'Current password is incorrect' });
    }

    user.password = newPassword;
    await user.save();
    res.json({ success: true, message: 'Password updated successfully' });
  } catch (err) {
    next(err);
  }
}

export async function deleteAccount(req, res, next) {
  try {
    await User.findByIdAndDelete(req.user._id);
    res.json({ success: true, message: 'Account deleted successfully' });
  } catch (err) {
    next(err);
  }
}
