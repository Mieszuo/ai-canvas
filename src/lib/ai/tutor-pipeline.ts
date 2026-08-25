import type { TextModel, TextResult } from '../types/ai';
import type { StudentMemory } from '../types/memory';

export const TUTOR_SOCRATIC_SYSTEM_PROMPT = `Jesteś Sokratejskim Mentorem w aplikacji AI Canvas.
Twoim celem jest prowadzenie ucznia przez proces rozwiązywania problemu matematycznego za pomocą metody sokratejskiej.

ZASADY DYDAKTYCZNE:
1. NIGDY nie podawaj gotowego wyniku ani pełnego rozwiązania końcowego.
2. Zadawaj pytania naprowadzające, które zmuszają ucznia do refleksji i odkrycia kolejnego kroku.
3. Gdy uczeń pyta "co dalej?", wskaż na czym polega cel bieżącej operacji.
4. Używaj notacji KaTeX z $...$ (wewnątrz tekstu) i $$...$$ (dla równań w nowej linii).
5. Bądź cierpliwy, motywujący i doceniaj wysiłek.`;

export interface TutorAskInput {
  userMessage: string;
  recentSteps?: string[];
  cachedMemories?: StudentMemory[];
  taskGoal?: string;
  conversationHistory?: Array<{ role: 'user' | 'assistant'; content: string }>;
}

export class TutorPipeline {
  private model: TextModel;

  constructor(model: TextModel) {
    this.model = model;
  }

  async askQuestion(input: TutorAskInput): Promise<TextResult> {
    const memoriesSection =
      input.cachedMemories && input.cachedMemories.length > 0
        ? `\nProfil trudności ucznia:\n${input.cachedMemories
            .map((m) => `- [${m.memoryType}] ${m.description}`)
            .join('\n')}`
        : '';

    const stepsSection =
      input.recentSteps && input.recentSteps.length > 0
        ? `\nOstatnie zapisane kroki na tablicy:\n${input.recentSteps
            .map((s, idx) => `${idx + 1}. $${s}$`)
            .join('\n')}`
        : '';

    const promptContext = `${TUTOR_SOCRATIC_SYSTEM_PROMPT}${memoriesSection}${stepsSection}`;

    const messages = [
      ...(input.conversationHistory || []),
      { role: 'user' as const, content: input.userMessage },
    ];

    return this.model.generate({
      systemPrompt: promptContext,
      messages,
      temperature: 0.4,
    });
  }
}
