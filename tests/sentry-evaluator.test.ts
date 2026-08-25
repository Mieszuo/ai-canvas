import { describe, it, expect } from 'vitest';
import { SentryEvaluator } from '@/lib/ai/sentry-evaluator';
import { MockAIModel } from '@/lib/ai/mock-model';

describe('Sentry Pipeline & Evaluator', () => {
  it('uses deterministic result without calling LLM when confident (0 token cost)', async () => {
    const mockModel = new MockAIModel();
    const sentry = new SentryEvaluator(mockModel);

    const res = await sentry.evaluate({
      previousStep: '2x + 3 = 7',
      currentStep: '2x = 4',
      cachedMemories: [],
      bbox: { x: 10, y: 10, width: 100, height: 30 },
    });

    expect(res.hasError).toBe(false);
    expect(res.verifiedBy).toBe('deterministic');
    expect(res.confidence).toBe(1.0);
    expect(mockModel.callCount).toBe(0); // 0 token cost!
  });

  it('detects deterministic error without LLM', async () => {
    const mockModel = new MockAIModel();
    const sentry = new SentryEvaluator(mockModel);

    const res = await sentry.evaluate({
      previousStep: '3x = 9',
      currentStep: 'x = 9',
      cachedMemories: [],
      bbox: { x: 50, y: 80, width: 120, height: 40 },
    });

    expect(res.hasError).toBe(true);
    expect(res.verifiedBy).toBe('deterministic');
    expect(res.shortHint).toContain('Pominięto dzielenie');
    expect(mockModel.callCount).toBe(0);
    expect(res.coordinates).toEqual({ x: 110, y: 100 }); // Center of bbox
  });

  it('falls back to LLM evaluator when deterministic check is uncertain', async () => {
    const mockModel = new MockAIModel({
      jsonResponse: {
        has_error: true,
        severity: 'hint',
        short_hint: 'Pamiętaj o uwzględnieniu dziedziny pierwiastka (x >= 0).',
        confidence: 0.94,
        error_concept: 'domain_restriction',
      },
    });

    const sentry = new SentryEvaluator(mockModel);

    const res = await sentry.evaluate({
      previousStep: '\\sqrt{x} = 4',
      currentStep: 'x = 16',
      cachedMemories: [
        {
          id: 'mem-1',
          userId: 'u-1',
          concept: 'Pierwiastki',
          memoryType: 'habit',
          description: 'Często zapomina o dziedzinie przy pierwiastkowaniu',
          occurrenceCount: 3,
          lastDetectedAt: new Date().toISOString(),
        },
      ],
      bbox: { x: 200, y: 300, width: 80, height: 40 },
    });

    expect(mockModel.callCount).toBe(1);
    expect(res.verifiedBy).toBe('sentry_llm');
    expect(res.hasError).toBe(true);
    expect(res.confidence).toBe(0.94);
    expect(res.shortHint).toContain('dziedziny');
  });

  it('suppresses false alarms when LLM confidence is below threshold (< 0.75)', async () => {
    const mockModel = new MockAIModel({
      jsonResponse: {
        has_error: true,
        short_hint: 'Niepewna wskazówka',
        confidence: 0.60,
      },
    });

    const sentry = new SentryEvaluator(mockModel);

    const res = await sentry.evaluate({
      previousStep: 'f(x) = x^2',
      currentStep: 'f\'(x) = 2x',
      cachedMemories: [],
    });

    // Confidence gating (< 0.75) suppresses error
    expect(res.hasError).toBe(false);
  });
});
