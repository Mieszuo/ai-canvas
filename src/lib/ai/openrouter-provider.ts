import { createOpenAI } from '@ai-sdk/openai';

export type ModelTier = 'fast' | 'medium' | 'pro';

export interface ModelTierConfig {
  id: ModelTier;
  label: string;
  badge: string;
  description: string;
  modelSlug: string;
}

export const MODEL_TIERS: Record<ModelTier, ModelTierConfig> = {
  fast: {
    id: 'fast',
    label: '⚡ Szybki (Gemini Flash)',
    badge: 'Fast',
    description: 'Błyskawiczny czas odpowiedzi, idealny do szybkich pytań i algebry.',
    modelSlug: '~google/gemini-flash-latest',
  },
  medium: {
    id: 'medium',
    label: '⚖️ Zrównoważony (GPT-4o Mini)',
    badge: 'Medium',
    description: 'Wysoka precyzja matematyczna i doskonałe wskazówki sokratejskie.',
    modelSlug: 'openai/gpt-4o-mini',
  },
  pro: {
    id: 'pro',
    label: '🧠 Najmocniejszy (DeepSeek / Claude)',
    badge: 'Pro',
    description: 'Najgłębsze rozumowanie dedukcyjne, trudne dowody i zadania olimpijskie.',
    modelSlug: 'deepseek/deepseek-chat',
  },
};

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

export const DEFAULT_TUTOR_MODEL = MODEL_TIERS.fast.modelSlug;
export const DEFAULT_SENTRY_MODEL = MODEL_TIERS.fast.modelSlug;
