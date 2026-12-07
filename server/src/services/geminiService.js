import { GoogleGenerativeAI } from '@google/generative-ai';
import { env } from '../config/env.js';

export function isGeminiConfigured() {
  return Boolean(env.geminiApiKey && env.geminiApiKey.trim().length > 0);
}

const FALLBACK_MODELS = [
  'gemini-2.5-flash-lite',
  'gemini-flash-lite-latest',
  'gemini-3-flash-preview',
  'gemini-3.1-flash-lite-preview',
  'gemini-flash-latest',
  'gemini-2.5-flash',
];

async function generateWithFallback(genAI, contents, jsonMode = true) {
  const candidates = Array.from(new Set([env.geminiModel, ...FALLBACK_MODELS].filter(Boolean)));
  let lastError = null;

  for (const modelName of candidates) {
    try {
      const model = genAI.getGenerativeModel({
        model: modelName,
        ...(jsonMode ? { generationConfig: { responseMimeType: 'application/json' } } : {}),
      });
      const result = await model.generateContent(contents);
      return { text: result.response.text().trim(), modelUsed: modelName };
    } catch (err) {
      lastError = err;
      const msg = String(err?.message || '').toLowerCase();
      // Retry next model when model is retired/not found or temporarily overloaded (503)
      if (
        msg.includes('404') ||
        msg.includes('503') ||
        msg.includes('not found') ||
        msg.includes('not supported') ||
        msg.includes('unavailable') ||
        msg.includes('high demand') ||
        msg.includes('overloaded')
      ) {
        continue;
      }
      throw err;
    }
  }

  throw lastError || new Error('No compatible Gemini model responded.');
}

export async function analyzePlantImageWithGemini({
  buffer,
  mimeType,
  plantName,
  partAnalyzed,
  symptomNotes = '',
}) {
  if (!isGeminiConfigured()) {
    const err = new Error(
      'Google Gemini API key (GEMINI_API_KEY) is not configured on the server. Add GEMINI_API_KEY to server/.env to enable AI plant image analysis.'
    );
    err.status = 503;
    err.code = 'AI_NOT_CONFIGURED';
    throw err;
  }

  const genAI = new GoogleGenerativeAI(env.geminiApiKey);

  const prompt = `You are a botanical and agronomic triage assistant. Analyze the provided ${partAnalyzed} image of "${plantName}".
${symptomNotes ? `User notes: ${symptomNotes}` : ''}

Rules:
- Never claim a confirmed medical/botanical diagnosis; frame findings as possible observations.
- If the image is blurry, dark, or unclear, say so and request a clearer close-up photo.
- Recommend consulting a local agronomist or horticulturist for severe or spreading issues.

Respond ONLY with valid JSON matching this exact shape:
{
  "possibleIssue": "short summary of possible issue or 'No obvious visible symptoms'",
  "confidenceNote": "qualitative confidence & image clarity note",
  "severity": "low" | "moderate" | "high" | "uncertain",
  "possibleCauses": ["cause 1", "cause 2"],
  "suggestedActions": ["action 1", "action 2", "action 3"]
}`;

  const { text: rawText, modelUsed } = await generateWithFallback(
    genAI,
    [
      prompt,
      {
        inlineData: {
          data: buffer.toString('base64'),
          mimeType,
        },
      },
    ],
    true
  );

  const jsonMatch = rawText.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw Object.assign(new Error('AI service returned an unexpected response format.'), {
      status: 502,
    });
  }

  const parsed = JSON.parse(jsonMatch[0]);
  const validSeverities = ['low', 'moderate', 'high', 'uncertain'];

  return {
    possibleIssue: String(parsed.possibleIssue || 'Uncertain visible symptoms'),
    confidenceNote: String(parsed.confidenceNote || `Advisory assessment via ${modelUsed}`),
    severity: validSeverities.includes(parsed.severity) ? parsed.severity : 'uncertain',
    possibleCauses: Array.isArray(parsed.possibleCauses) ? parsed.possibleCauses.slice(0, 5) : [],
    suggestedActions: Array.isArray(parsed.suggestedActions)
      ? parsed.suggestedActions.slice(0, 6)
      : [],
    modelUsed,
  };
}

export async function askPlantAssistantWithGemini({ question, plantContext = '' }) {
  if (!isGeminiConfigured()) {
    const err = new Error(
      'Google Gemini API key (GEMINI_API_KEY) is not configured on the server. Add GEMINI_API_KEY to server/.env to enable AI plant-care advice.'
    );
    err.status = 503;
    err.code = 'AI_NOT_CONFIGURED';
    throw err;
  }

  const genAI = new GoogleGenerativeAI(env.geminiApiKey);
  const prompt = `You are FarmVision 3D's practical gardening and agronomy assistant.
${plantContext ? `Plant/Crop context: ${plantContext}` : ''}
Question: ${question}

Give clear, concise, practical recommendations (watering, light, soil, organic care) and remind the user to verify severe disease with a local specialist.`;

  const { text, modelUsed } = await generateWithFallback(genAI, prompt, false);
  return { answer: text, modelUsed };
}
