import type { SentryInput, SentryResult, TextModel } from '../types/ai';
import { checkStepEquivalence } from '../interpretation/deterministic-checker';

export const SENTRY_SYSTEM_PROMPT = `Jesteś Sentry — ultra-szybkim, dyskretnym strażnikiem toku rozumowania ucznia na tablicy matematycznej.
Twoim zadaniem jest sprawdzenie, czy OSTATNI krok wykonany przez ucznia jest poprawny w kontekście zadania i poprzednich kroków.

ZASADY:
1. Zwracaj WYŁĄCZNIE poprawny format JSON (żadnego dodatkowego tekstu ani bloków markdown).
2. Jeśli krok jest poprawny lub uczeń jest w trakcie pisania: zwróć "has_error": false, "confidence": 1.0.
3. Jeśli wystąpił błąd:
   - "has_error": true
   - "confidence": liczba od 0.0 do 1.0 (określająca Twoją pewność)
   - "severity": "hint" | "warning" | "error"
   - "short_hint": krótka, życzliwa wskazówka (max 1 zdanie, BEZ podawania gotowego wyniku!)
   - "error_concept": identyfikator pojęcia błędu (np. "domain_restriction", "sign_error")

FORMAT JSON:
{
  "has_error": boolean,
  "confidence": number,
  "severity": "hint" | "warning" | "error",
  "short_hint": string | null,
  "error_concept": string | null
}`;

export class SentryEvaluator {
  private model: TextModel;

  constructor(model: TextModel) {
    this.model = model;
  }

  async evaluate(input: SentryInput): Promise<SentryResult> {
    const { previousStep, currentStep, bbox, cachedMemories, taskGoal } = input;

    // Center coordinates from bbox if available
    const coordinates = bbox
      ? {
          x: Math.round(bbox.x + bbox.width / 2),
          y: Math.round(bbox.y + bbox.height / 2),
        }
      : undefined;

    // --- Tier 1: Deterministic Check (0 tokens!) ---
    const detResult = checkStepEquivalence(previousStep, currentStep);

    if (detResult.isDetermined) {
      if (!detResult.isEquivalent) {
        return {
          hasError: true,
          severity: 'hint',
          shortHint: detResult.error || 'Wykryto niezgodność w tym kroku.',
          confidence: detResult.confidence,
          coordinates,
          errorConcept: detResult.errorConcept || 'algebraic_step_mismatch',
          verifiedBy: 'deterministic',
        };
      } else {
        return {
          hasError: false,
          confidence: detResult.confidence,
          coordinates,
          verifiedBy: 'deterministic',
        };
      }
    }

    // --- Tier 2: Sentry LLM Evaluator (Fallback) ---
    const memoriesContext =
      cachedMemories.length > 0
        ? `\nZnane tendencje ucznia:\n${cachedMemories
            .map((m) => `- [${m.memoryType}] ${m.description}`)
            .join('\n')}`
        : '';

    const userPrompt = `Zadanie / Cel: ${taskGoal || 'Brak sprecyzowanego celu'}${memoriesContext}
Poprzedni krok: ${previousStep || 'Brak'}
Bieżący krok: ${currentStep}`;

    try {
      const response = await this.model.generate({
        systemPrompt: SENTRY_SYSTEM_PROMPT,
        messages: [{ role: 'user', content: userPrompt }],
        temperature: 0.1,
      });

      // Extract JSON from response
      const cleanContent = response.content.replace(/```json/g, '').replace(/```/g, '').trim();
      const parsed = JSON.parse(cleanContent);

      const confidence = typeof parsed.confidence === 'number' ? parsed.confidence : 0.8;
      const rawHasError = Boolean(parsed.has_error);

      // --- Confidence Gating ---
      // If confidence < 0.75, silence false alarms
      const hasError = rawHasError && confidence >= 0.75;

      return {
        hasError,
        severity: parsed.severity || 'hint',
        shortHint: hasError ? parsed.short_hint || 'Sprawdź ten krok.' : undefined,
        confidence,
        coordinates,
        errorConcept: parsed.error_concept || undefined,
        verifiedBy: 'sentry_llm',
      };
    } catch {
      // Graceful fallback on LLM / JSON parse error
      return {
        hasError: false,
        confidence: 0.5,
        coordinates,
        verifiedBy: 'sentry_llm',
      };
    }
  }
}
