import type { BoundingBox } from './canvas';

export type MathIntent =
  | 'solve_equation'
  | 'factor_expression'
  | 'simplify'
  | 'substitute'
  | 'differentiate'
  | 'integrate'
  | 'prove_statement'
  | 'unknown';

export interface StepContext {
  id: string;
  timestamp: number;
  latex?: string;
  textContent?: string;
  bbox: BoundingBox;
  operation?: string;
  confidence?: number;
}

export interface EducationalStep {
  id: string;
  sessionId: string;
  stepOrder: number;
  latex?: string;
  textContent?: string;
  detectedIntent?: MathIntent | string;
  operation?: string;
  confidence: number;
  bbox: BoundingBox;
  createdAt: string;
}

export interface DetectedError {
  id: string;
  stepId?: string;
  errorConcept: string;
  severity: 'hint' | 'warning' | 'error';
  shortHint: string;
  verifiedBy: 'deterministic' | 'sentry_llm';
  resolved: boolean;
  coordinates?: { x: number; y: number };
  createdAt: string;
}

export interface ProjectSession {
  id: string;
  projectId: string;
  userId: string;
  taskGoal?: string;
  status: 'in_progress' | 'completed' | 'abandoned';
  steps: EducationalStep[];
  startedAt: string;
  endedAt?: string;
}
