import type { StepContext } from '../types/education';
import { parseLinearEquation } from '../interpretation/math-parser';

export function reconstructReasoningChain(steps: StepContext[]): string[] {
  if (steps.length === 0) return ['Brak zarejestrowanych kroków do wyjaśnienia.'];

  return steps.map((step, index) => {
    const raw = step.latex || step.textContent || '';
    const parsed = parseLinearEquation(raw);

    if (index === 0) {
      return `Krok 1: Wychodzisz od początkowego wyrażenia: $${raw}$`;
    }

    const prev = steps[index - 1];
    const prevRaw = prev.latex || prev.textContent || '';
    const prevParsed = parseLinearEquation(prevRaw);

    if (parsed && prevParsed) {
      if (prevParsed.constant !== 0 && parsed.constant === 0) {
        const val = Math.abs(prevParsed.constant);
        const op = prevParsed.constant > 0 ? `Odejmujesz ${val}` : `Dodajesz ${val}`;
        return `Krok ${index + 1}: ${op} od obu stron równania, uzyskując: $${raw}$`;
      }

      if (prevParsed.coeff !== 1 && parsed.coeff === 1) {
        return `Krok ${index + 1}: Dzielisz przez ${prevParsed.coeff} obie strony równania, otrzymując: $${raw}$`;
      }
    }

    if (step.operation === 'subtract_constant') {
      return `Krok ${index + 1}: Odejmujesz wyraz wolny od obu stron, uzyskując: $${raw}$`;
    }

    if (step.operation === 'divide_coefficient') {
      return `Krok ${index + 1}: Dzielisz przez współczynnik obie strony, uzyskując: $${raw}$`;
    }

    return `Krok ${index + 1}: Przekształcasz wyrażenie do postaci: $${raw}$`;
  });
}
