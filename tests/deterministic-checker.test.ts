import { describe, it, expect } from 'vitest';
import { checkStepEquivalence } from '@/lib/interpretation/deterministic-checker';
import { detectIntent } from '@/lib/interpretation/intent-detector';

describe('Deterministic Algebraic Checks & Intent Detection', () => {
  describe('detectIntent', () => {
    it('detects equation solving intent', () => {
      expect(detectIntent('2x + 3 = 7')).toBe('solve_equation');
      expect(detectIntent('3x - 5 = 10')).toBe('solve_equation');
    });

    it('detects factoring intent', () => {
      expect(detectIntent('(x - 2)(x + 3) = 0')).toBe('solve_equation');
      expect(detectIntent('x^2 - 5x + 6')).toBe('factor_expression');
    });

    it('detects simplification intent', () => {
      expect(detectIntent('2(3x + 4) - 5x')).toBe('simplify');
    });
  });

  describe('checkStepEquivalence (Linear Equations)', () => {
    it('detects valid constant subtraction: 2x + 3 = 7 -> 2x = 4', () => {
      const result = checkStepEquivalence('2x + 3 = 7', '2x = 4');
      expect(result.isEquivalent).toBe(true);
      expect(result.operation).toBe('subtract_constant');
      expect(result.confidence).toBe(1.0);
    });

    it('detects valid coefficient division: 2x = 4 -> x = 2', () => {
      const result = checkStepEquivalence('2x = 4', 'x = 2');
      expect(result.isEquivalent).toBe(true);
      expect(result.operation).toBe('divide_coefficient');
      expect(result.confidence).toBe(1.0);
    });

    it('detects invalid division omission: 3x = 9 -> x = 9', () => {
      const result = checkStepEquivalence('3x = 9', 'x = 9');
      expect(result.isEquivalent).toBe(false);
      expect(result.error).toContain('współczynnik');
      expect(result.errorConcept).toBe('division_by_coefficient');
      expect(result.confidence).toBe(1.0);
    });

    it('detects sign error during term transposition: 2x + 3 = 7 -> 2x = 10', () => {
      const result = checkStepEquivalence('2x + 3 = 7', '2x = 10');
      expect(result.isEquivalent).toBe(false);
      expect(result.errorConcept).toBe('sign_error');
    });

    it('handles identical steps (user rewriting)', () => {
      const result = checkStepEquivalence('2x = 4', '2x = 4');
      expect(result.isEquivalent).toBe(true);
      expect(result.operation).toBe('identity');
    });

    it('returns uncertain for complex expressions needing Sentry LLM', () => {
      const result = checkStepEquivalence('\\int x dx', '\\frac{x^2}{2} + C');
      expect(result.isDetermined).toBe(false);
    });
  });
});
