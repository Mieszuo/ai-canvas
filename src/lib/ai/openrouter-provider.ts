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

// Recommended active OpenRouter models (auto-aliased or direct)
export const DEFAULT_TUTOR_MODEL =
  process.env.OPENROUTER_MODEL || '~google/gemini-flash-latest';

// Fast model for Live Sentry evaluation
export const DEFAULT_SENTRY_MODEL =
  process.env.OPENROUTER_MODEL || '~google/gemini-flash-latest';
