export interface ParsedLinearEquation {
  coeff: number;
  variable: string;
  constant: number;
  rhs: number;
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
    .replace(/\\times/g, '*');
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
  // Examples: 2x+3, 2x-3, -3x+5, 2x, x, -x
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
