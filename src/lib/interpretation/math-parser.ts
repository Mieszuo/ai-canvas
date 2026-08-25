export interface ParsedLinearEquation {
  coeff: number;
  variable: string;
  constant: number;
  rhs: number;
  raw: string;
}

export interface ParsedArithmeticEquation {
  lhsExpr: string;
  rhsExpr?: string;
  evaluatedLhs?: number;
  evaluatedRhs?: number;
  isIncomplete: boolean;
  isCorrect?: boolean;
  raw: string;
}

/**
 * Normalizes math string (removes spaces, standardizes equals and minus signs)
 */
export function normalizeMathString(str: string): string {
  return str
    .replace(/\s+/g, '')
    .replace(/–|—/g, '-')
    .replace(/\\cdot/g, '*')
    .replace(/\\times/g, '*')
    .replace(/×/g, '*')
    .replace(/÷/g, '/');
}

/**
 * Parses arithmetic equation e.g. "7 + 8 =", "7 + 8 = 15", "12 * 4 = 48"
 */
export function parseArithmeticEquation(input: string): ParsedArithmeticEquation | null {
  const norm = normalizeMathString(input);
  if (!norm.includes('=')) return null;

  const parts = norm.split('=');
  if (parts.length > 2) return null;

  const lhs = parts[0];
  const rhs = parts[1];

  // Safe arithmetic evaluator (numbers, +, -, *, /, parenthesis)
  const safeEval = (expr: string): number | null => {
    if (!expr || !/^[0-9+\-*/.()]+$/.test(expr)) return null;
    try {
      // Evaluate simple arithmetic safely
      const fn = new Function(`return (${expr});`);
      const val = fn();
      return typeof val === 'number' && !isNaN(val) && isFinite(val) ? val : null;
    } catch {
      return null;
    }
  };

  const evaluatedLhs = safeEval(lhs);
  if (evaluatedLhs === null) return null;

  // Incomplete e.g. "7 + 8 ="
  if (!rhs || rhs.trim() === '') {
    return {
      lhsExpr: lhs,
      evaluatedLhs,
      isIncomplete: true,
      raw: input,
    };
  }

  const evaluatedRhs = safeEval(rhs);
  if (evaluatedRhs === null) return null;

  const isCorrect = Math.abs(evaluatedLhs - evaluatedRhs) < 1e-9;

  return {
    lhsExpr: lhs,
    rhsExpr: rhs,
    evaluatedLhs,
    evaluatedRhs,
    isIncomplete: false,
    isCorrect,
    raw: input,
  };
}

/**
 * Parses linear equations of form: ax + b = c, ax - b = c, ax = c, x = c
 */
export function parseLinearEquation(input: string): ParsedLinearEquation | null {
  const norm = normalizeMathString(input);
  if (!norm.includes('=')) return null;

  const parts = norm.split('=');
  if (parts.length !== 2) return null;

  const [lhs, rhsStr] = parts;
  const rhs = parseFloat(rhsStr);
  if (isNaN(rhs)) return null;

  // Regex to match ax + b, ax - b, ax, x, +x, -x
  const match = lhs.match(/^([+-]?\d*(?:\.\d+)?)?([a-zA-Z])(?:([+-]\d+(?:\.\d+)?))?$/);
  if (!match) return null;

  const rawCoeff = match[1];
  const variable = match[2];
  const rawConst = match[3];

  let coeff = 1;
  if (rawCoeff === '-' || rawCoeff === '-1') {
    coeff = -1;
  } else if (rawCoeff === '+' || rawCoeff === '') {
    coeff = 1;
  } else if (rawCoeff !== undefined) {
    coeff = parseFloat(rawCoeff);
    if (isNaN(coeff)) return null;
  }

  let constant = 0;
  if (rawConst) {
    constant = parseFloat(rawConst);
    if (isNaN(constant)) return null;
  }

  return { coeff, variable, constant, rhs, raw: input };
}
