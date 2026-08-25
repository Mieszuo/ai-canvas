import type { TextModel, VisionModel, AIProviderConfig } from '../types/ai';

export * from '../types/ai';

export function createDefaultAIConfig(textModel: TextModel, visionModel?: VisionModel): AIProviderConfig {
  return {
    sentryModel: textModel,
    tutorModel: textModel,
    visionModel,
  };
}
