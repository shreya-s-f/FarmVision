import { PlantAnalysis } from '../models/PlantAnalysis.js';
import { Notification } from '../models/Notification.js';
import { storeUploadedImage } from '../services/uploadService.js';
import { env } from '../config/env.js';
import {
  analyzePlantImageWithGemini,
  askPlantAssistantWithGemini,
  isGeminiConfigured,
} from '../services/geminiService.js';

export function getDoctorStatus(_req, res) {
  res.json({
    success: true,
    configured: isGeminiConfigured(),
    provider: 'google-gemini',
    model: env.geminiModel,
  });
}

export async function analyzePlant(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Plant image file is required' });
    }

    const plantName = (req.body.plantName || '').trim() || 'Unnamed Plant';
    const partAnalyzed = req.body.partAnalyzed || 'leaf';
    const mode = req.body.mode === 'agriculture' ? 'agriculture' : 'home_garden';

    const analyzer = req.app.locals.plantAnalyzer || analyzePlantImageWithGemini;
    const analysisResult = await analyzer({
      buffer: req.file.buffer,
      mimeType: req.file.mimetype,
      plantName,
      partAnalyzed,
      symptomNotes: req.body.notes || '',
    });

    const uploaded = await storeUploadedImage(req.file);

    const report = await PlantAnalysis.create({
      userId: req.user._id,
      mode,
      plantId: req.body.plantId || null,
      cropZoneId: req.body.cropZoneId || null,
      plantName,
      partAnalyzed,
      imageUrl: uploaded.url,
      possibleIssue: analysisResult.possibleIssue,
      confidenceNote: analysisResult.confidenceNote,
      severity: analysisResult.severity,
      possibleCauses: analysisResult.possibleCauses,
      suggestedActions: analysisResult.suggestedActions,
    });

    await Notification.create({
      userId: req.user._id,
      type: 'ai_complete',
      title: `AI Scan Complete: ${plantName}`,
      message: `Advisory check noted "${report.possibleIssue}" (${report.severity} severity).`,
      actionUrl: '/doctor',
    });

    res.status(201).json({ success: true, report });
  } catch (err) {
    if (err.code === 'AI_NOT_CONFIGURED') {
      return res.status(503).json({
        success: false,
        code: 'AI_NOT_CONFIGURED',
        message: err.message,
      });
    }
    next(err);
  }
}

export async function askPlantAssistant(req, res, next) {
  try {
    const question = (req.body.question || '').trim();
    if (!question) {
      return res.status(400).json({ success: false, message: 'Please enter a plant care question' });
    }

    const asker = req.app.locals.plantAssistant || askPlantAssistantWithGemini;
    const result = await asker({
      question,
      plantContext: (req.body.plantContext || '').trim(),
    });

    res.json({ success: true, ...result });
  } catch (err) {
    if (err.code === 'AI_NOT_CONFIGURED') {
      return res.status(503).json({
        success: false,
        code: 'AI_NOT_CONFIGURED',
        message: err.message,
      });
    }
    next(err);
  }
}

export async function listAnalysisHistory(req, res, next) {
  try {
    const filter = { userId: req.user._id };
    if (req.query.mode) filter.mode = req.query.mode;
    const reports = await PlantAnalysis.find(filter).sort({ createdAt: -1 }).limit(30).lean();
    res.json({ success: true, reports });
  } catch (err) {
    next(err);
  }
}

export async function deleteAnalysis(req, res, next) {
  try {
    const deleted = await PlantAnalysis.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }
    res.json({ success: true, message: 'Analysis deleted' });
  } catch (err) {
    next(err);
  }
}
