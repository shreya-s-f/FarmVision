import mongoose from 'mongoose';

const plantAnalysisSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    mode: { type: String, enum: ['home_garden', 'agriculture'], default: 'home_garden' },
    plantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Plant', default: null },
    cropZoneId: { type: mongoose.Schema.Types.ObjectId, ref: 'CropZone', default: null },
    plantName: { type: String, required: true, trim: true },
    partAnalyzed: {
      type: String,
      enum: ['leaf', 'flower', 'stem', 'whole_plant', 'crop'],
      default: 'leaf',
    },
    imageUrl: { type: String, required: true },
    possibleIssue: { type: String, required: true },
    confidenceNote: { type: String, default: 'Advisory assessment' },
    severity: {
      type: String,
      enum: ['low', 'moderate', 'high', 'uncertain'],
      default: 'uncertain',
    },
    possibleCauses: [{ type: String }],
    suggestedActions: [{ type: String }],
    uncertaintyDisclaimer: {
      type: String,
      default:
        'AI predictions are advisory only and not a confirmed botanical or agronomic diagnosis. Consider clearer photos or local expert verification for serious issues.',
    },
    aiProvider: { type: String, default: 'gemini' },
  },
  { timestamps: true }
);

export const PlantAnalysis = mongoose.model('PlantAnalysis', plantAnalysisSchema);
