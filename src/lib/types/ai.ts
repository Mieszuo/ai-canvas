import type { BoundingBox } from './canvas';
import type { StudentMemory } from './memory';
import type { StepContext } from './education';

export interface SentryResult {
  hasError: boolean;
  isQuestion?: boolean;
  severity?: 'hint' | 'warning' | 'error';
  shortHint?: string;
  thoughtfulResponse?: string;
  confidence: number;
  coordinates?: { x: number; y: number };
  errorConcept?: string;
  verifiedBy: 'deterministic' | 'sentry_llm';
}

export interface SentryInput {
  previousStep?: string;
  currentStep: string;
  recentSteps?: StepContext[];
  cachedMemories: StudentMemory[];
  taskGoal?: string;
  bbox?: BoundingBox;
}

export interface TextInput {
  systemPrompt: string;
  messages: Array<{ role: 'user' | 'assistant' | 'system'; content: string }>;
  temperature?: number;
  maxTokens?: number;
}

export interface TextResult {
  content: string;
  usage?: { promptTokens: number; completionTokens: number };
}

export interface VisionInput {
  systemPrompt: string;
  imageBase64: string;
  mimeType?: string;
  promptText: string;
}

export interface VisionResult {
  content: string;
  extractedLatex?: string;
  confidence?: number;
}

export interface TextModel {
  generate(input: TextInput): Promise<TextResult>;
  stream?(input: TextInput): AsyncIterable<string>;
}

export interface VisionModel {
  analyze(input: VisionInput): Promise<VisionResult>;
}

export interface AIProviderConfig {
  sentryModel: TextModel;
  tutorModel: TextModel;
  visionModel?: VisionModel;
}
