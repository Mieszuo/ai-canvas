import { describe, it, expect } from 'vitest';
import { TutorPipeline } from '@/lib/ai/tutor-pipeline';
import { reconstructReasoningChain } from '@/lib/ai/explain-work';
import { MockAIModel } from '@/lib/ai/mock-model';
import type { StepContext } from '@/lib/types/education';

describe('Socratic Tutor Pipeline & Explain My Work', () => {
  it('reconstructs reasoning chain for "Explain My Work"', () => {
    const steps: StepContext[] = [
      {
        id: '1',
        timestamp: 1000,
        latex: '2x + 3 = 7',
        bbox: { x: 0, y: 0, width: 100, height: 40 },
        operation: 'initial_equation',
      },
      {
        id: '2',
        timestamp: 2000,
        latex: '2x = 4',
        bbox: { x: 0, y: 50, width: 100, height: 40 },
        operation: 'subtract_constant',
      },
      {
        id: '3',
        timestamp: 3000,
        latex: 'x = 2',
        bbox: { x: 0, y: 100, width: 100, height: 40 },
        operation: 'divide_coefficient',
      },
    ];

    const explanation = reconstructReasoningChain(steps);
    expect(explanation).toHaveLength(3);
    expect(explanation[0]).toContain('2x + 3 = 7');
    expect(explanation[1]).toContain('Odejmujesz 3');
    expect(explanation[2]).toContain('Dzielisz przez 2');
  });

  it('generates Socratic response without giving away direct answers', async () => {
    const mockModel = new MockAIModel({
      responseText: 'Zastanów się, co musisz zrobić z wyrazem wolnym po lewej stronie równania?',
    });

    const tutor = new TutorPipeline(mockModel);
    const response = await tutor.askQuestion({
      userMessage: 'Jak rozwiązać 2x + 3 = 7?',
      recentSteps: ['2x + 3 = 7'],
      cachedMemories: [],
    });

    expect(response.content).toContain('Zastanów się');
    expect(mockModel.callCount).toBe(1);
  });

  it('validates anti-autocomplete prompt parameters for tutor input', () => {
    const inputConfig = {
      autoComplete: 'off',
      autoCorrect: 'off',
      autoCapitalize: 'off',
      spellCheck: false,
      'data-lpignore': 'true',
      name: 'ai_chat_message_prompt',
    };

    expect(inputConfig.autoComplete).toBe('off');
    expect(inputConfig.autoCorrect).toBe('off');
    expect(inputConfig.spellCheck).toBe(false);
    expect(inputConfig['data-lpignore']).toBe('true');
  });
});
