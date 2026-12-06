import { GoogleGenerativeAI } from '@google/generative-ai';
import { env } from '../config/env.js';

export function isGeminiConfigured() {
  return Boolean(env.geminiApiKey && env.geminiApiKey.trim().length > 0);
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
  const model = genAI.getGenerativeModel({ model: env.geminiModel });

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

  const result = await model.generateContent([
    prompt,
    {
      inlineData: {
        data: buffer.toString('base64'),
        mimeType,
      },
    },
  ]);

  const rawText = result.response.text().trim();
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
    confidenceNote: String(parsed.confidenceNote || 'Advisory visual assessment'),
    severity: validSeverities.includes(parsed.severity) ? parsed.severity : 'uncertain',
    possibleCauses: Array.isArray(parsed.possibleCauses) ? parsed.possibleCauses.slice(0, 5) : [],
    suggestedActions: Array.isArray(parsed.suggestedActions)
      ? parsed.suggestedActions.slice(0, 6)
      : [],
  };
}
