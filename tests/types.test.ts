import { describe, it, expect } from 'vitest';
import type { EducationalStep, StepContext, DetectedError } from '@/lib/types/education';
import type { StudentMemory, MemoryType } from '@/lib/types/memory';
import type { SentryResult, SentryInput, TextModel, VisionModel } from '@/lib/types/ai';

describe('Domain Models & Educational State Types', () => {
  it('instantiates valid EducationalStep structure', () => {
    const step: EducationalStep = {
      id: 'step-1',
      sessionId: 'session-1',
      stepOrder: 1,
      latex: '2x + 3 = 7',
      detectedIntent: 'solve_equation',
      operation: 'subtract_constant',
      confidence: 0.95,
      bbox: { x: 100, y: 100, width: 200, height: 50 },
      createdAt: new Date().toISOString(),
    };
    expect(step.latex).toBe('2x + 3 = 7');
    expect(step.detectedIntent).toBe('solve_equation');
  });

  it('supports all required MemoryType variants', () => {
    const types: MemoryType[] = [
      'misconception',
      'weakness',
      'strength',
      'habit',
      'preference',
      'mastery',
    ];
    expect(types).toHaveLength(6);

    const memory: StudentMemory = {
      id: 'mem-1',
      userId: 'user-1',
      concept: 'Wzory skróconego mnożenia',
      memoryType: 'misconception',
      description: 'Myli (a-b)^2 z a^2 - b^2',
      occurrenceCount: 2,
      lastDetectedAt: new Date().toISOString(),
    };
    expect(memory.memoryType).toBe('misconception');
  });

  it('validates SentryResult schema with confidence gating', () => {
    const result: SentryResult = {
      hasError: true,
      severity: 'hint',
      shortHint: 'Sprawdź znak przy redukcji wyrazów.',
      confidence: 0.92,
      coordinates: { x: 150, y: 220 },
      errorConcept: 'sign_change',
      verifiedBy: 'deterministic',
    };
    expect(result.hasError).toBe(true);
    expect(result.confidence).toBeGreaterThanOrEqual(0.9);
  });
});
