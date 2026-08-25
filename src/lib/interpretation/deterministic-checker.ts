import { normalizeMathString, parseLinearEquation } from './math-parser';

export interface StepEquivalenceResult {
  isDetermined: boolean;
  isEquivalent: boolean;
  operation?: string;
  error?: string;
  errorConcept?: string;
  confidence: number;
}

/**
 * Checks algebraic equivalence between two consecutive steps deterministically (0 tokens)
 */
export function checkStepEquivalence(
  prevLatex?: string,
  currLatex?: string
): StepEquivalenceResult {
  if (!currLatex) {
    return { isDetermined: true, isEquivalent: true, confidence: 1.0 };
  }

  // If no previous step, single step is treated as valid start
  if (!prevLatex) {
    return { isDetermined: true, isEquivalent: true, confidence: 1.0 };
  }

  const normPrev = normalizeMathString(prevLatex);
  const normCurr = normalizeMathString(currLatex);

  // 1. Identity / exact match
  if (normPrev === normCurr) {
    return {
      isDetermined: true,
      isEquivalent: true,
      operation: 'identity',
      confidence: 1.0,
    };
  }

  // 2. Linear equation analysis
  const prevEq = parseLinearEquation(normPrev);
  const currEq = parseLinearEquation(normCurr);

  if (prevEq && currEq && prevEq.variable === currEq.variable) {
    // Check for constant movement: ax + b = c -> ax = c - b
    if (prevEq.constant !== 0 && currEq.constant === 0 && prevEq.coeff === currEq.coeff) {
      const expectedRhs = prevEq.rhs - prevEq.constant;
      if (currEq.rhs === expectedRhs) {
        return {
          isDetermined: true,
          isEquivalent: true,
          operation: 'subtract_constant',
          confidence: 1.0,
        };
      } else if (currEq.rhs === prevEq.rhs + prevEq.constant) {
        return {
          isDetermined: true,
          isEquivalent: false,
          error: 'Błąd znaku przy przenoszeniu wyrazu wolnego na drugą stronę.',
          errorConcept: 'sign_error',
          confidence: 1.0,
        };
      }
    }

    // Check for coefficient division: ax = c -> x = c / a
    if (prevEq.constant === 0 && currEq.constant === 0) {
      if (prevEq.coeff !== 1 && currEq.coeff === 1) {
        const expectedVal = prevEq.rhs / prevEq.coeff;
        if (currEq.rhs === expectedVal) {
          return {
            isDetermined: true,
            isEquivalent: true,
            operation: 'divide_coefficient',
            confidence: 1.0,
          };
        } else if (currEq.rhs === prevEq.rhs) {
          return {
            isDetermined: true,
            isEquivalent: false,
            error: `Pominięto dzielenie przez współczynnik ${prevEq.coeff}.`,
            errorConcept: 'division_by_coefficient',
            confidence: 1.0,
          };
        }
      }
    }

    // General solution check for linear equations: (rhs - constant) / coeff
    const prevSol = (prevEq.rhs - prevEq.constant) / prevEq.coeff;
    const currSol = (currEq.rhs - currEq.constant) / currEq.coeff;

    if (Math.abs(prevSol - currSol) < 1e-9) {
      return {
        isDetermined: true,
        isEquivalent: true,
        operation: 'equivalent_transformation',
        confidence: 0.95,
      };
    }
  }

  // Not resolvable by simple linear rules -> pass to Sentry LLM
  return {
    isDetermined: false,
    isEquivalent: true,
    confidence: 0.5,
  };
}
