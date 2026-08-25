import type { MathIntent } from '../types/education';
import { normalizeMathString } from './math-parser';

export function detectIntent(latexOrText: string): MathIntent {
  const normalized = normalizeMathString(latexOrText);

  if (normalized.includes('=')) {
    return 'solve_equation';
  }

  // Factoring: e.g. x^2 - 5x + 6 or (x-2)(x+3)
  if (
    normalized.includes('^2') ||
    normalized.includes('x^2') ||
    /\([a-zA-Z0-9+-]+\)\([a-zA-Z0-9+-]+\)/.test(normalized)
  ) {
    return 'factor_expression';
  }

  if (
    normalized.includes('+') ||
    normalized.includes('-') ||
    normalized.includes('*') ||
    normalized.includes('/') ||
    (normalized.includes('(') && normalized.includes(')'))
  ) {
    return 'simplify';
  }

  return 'unknown';
}
