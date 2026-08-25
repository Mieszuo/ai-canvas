import { createOpenAI } from '@ai-sdk/openai';

export function getOpenRouterProvider(apiKey?: string) {
  const key =
    apiKey ||
    process.env.OPENROUTER_API_KEY ||
    process.env.NEXT_PUBLIC_OPENROUTER_API_KEY ||
    '';

  return createOpenAI({
    baseURL: 'https://openrouter.ai/api/v1',
    apiKey: key,
    headers: {
      'HTTP-Referer': 'https://ai-canvas.local',
      'X-Title': 'AI Canvas Educational Sentry',
    },
  });
}

// Default recommended fast model for Socratic Math mentoring
export const DEFAULT_TUTOR_MODEL =
  process.env.OPENROUTER_MODEL || 'google/gemini-2.0-flash-001';

// Fast model for Live Sentry evaluation
export const DEFAULT_SENTRY_MODEL =
  process.env.OPENROUTER_MODEL || 'google/gemini-2.0-flash-001';
