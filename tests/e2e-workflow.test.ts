import { describe, it, expect } from 'vitest';
import { SentryEvaluator } from '@/lib/ai/sentry-evaluator';
import { TutorPipeline } from '@/lib/ai/tutor-pipeline';
import { reconstructReasoningChain } from '@/lib/ai/explain-work';
import { MockAIModel } from '@/lib/ai/mock-model';
import { MemoryRepository, LocalStorageMemoryAdapter } from '@/lib/db/memory-repository';
import type { StepContext } from '@/lib/types/education';

describe('End-to-End Educational Workflow', () => {
  it('executes full student session: 2x + 3 = 7 -> 2x = 4 -> x = 2 with zero unnecessary tokens', async () => {
    const memoryRepo = new MemoryRepository(new LocalStorageMemoryAdapter());
    const mockModel = new MockAIModel({
      responseText: 'Świetnie! Zauważ, że podzieliłeś obie strony przez współczynnik 2 i uzyskałeś rozwiązanie.',
    });
    const sentry = new SentryEvaluator(mockModel);
    const tutor = new TutorPipeline(mockModel);

    // 1. Session start: Fetch cached memories for student (Algebra)
    const cachedMemories = await memoryRepo.getCachedSessionMemories('student-1', 'Algebra');
    expect(cachedMemories).toEqual([]);

    // 2. Step 1: Student writes initial equation: 2x + 3 = 7
    const step1Result = await sentry.evaluate({
      previousStep: undefined,
      currentStep: '2x + 3 = 7',
      cachedMemories,
      bbox: { x: 100, y: 100, width: 150, height: 40 },
    });
    expect(step1Result.hasError).toBe(false);
    expect(step1Result.verifiedBy).toBe('deterministic');
    expect(mockModel.callCount).toBe(0); // 0 tokens!

    // 3. Step 2: Student subtracts 3 from both sides: 2x = 4
    const step2Result = await sentry.evaluate({
      previousStep: '2x + 3 = 7',
      currentStep: '2x = 4',
      cachedMemories,
      bbox: { x: 100, y: 160, width: 120, height: 40 },
    });
    expect(step2Result.hasError).toBe(false);
    expect(step2Result.verifiedBy).toBe('deterministic');
    expect(mockModel.callCount).toBe(0); // 0 tokens!

    // 4. Step 3: Student divides by 2: x = 2
    const step3Result = await sentry.evaluate({
      previousStep: '2x = 4',
      currentStep: 'x = 2',
      cachedMemories,
      bbox: { x: 100, y: 220, width: 80, height: 40 },
    });
    expect(step3Result.hasError).toBe(false);
    expect(step3Result.verifiedBy).toBe('deterministic');
    expect(mockModel.callCount).toBe(0); // 0 tokens!

    // 5. Student asks "Co tutaj zrobiłem?" (Explain My Work)
    const recordedSteps: StepContext[] = [
      { id: '1', timestamp: 1000, latex: '2x + 3 = 7', bbox: { x: 100, y: 100, width: 150, height: 40 } },
      { id: '2', timestamp: 2000, latex: '2x = 4', bbox: { x: 100, y: 160, width: 120, height: 40 } },
      { id: '3', timestamp: 3000, latex: 'x = 2', bbox: { x: 100, y: 220, width: 80, height: 40 } },
    ];

    const reasoning = reconstructReasoningChain(recordedSteps);
    expect(reasoning).toHaveLength(3);
    expect(reasoning[0]).toContain('2x + 3 = 7');
    expect(reasoning[1]).toContain('Odejmujesz 3');
    expect(reasoning[2]).toContain('Dzielisz przez 2');

    // 6. Student asks Tutor chat for reinforcement
    const tutorReply = await tutor.askQuestion({
      userMessage: 'Czy moje rozwiązanie jest poprawne?',
      recentSteps: ['2x + 3 = 7', '2x = 4', 'x = 2'],
      cachedMemories,
    });
    expect(tutorReply.content).toContain('Świetnie');
    expect(mockModel.callCount).toBe(1);

    // 7. Session complete: Save mastery concept to long-term memory
    await memoryRepo.saveStudentMemory({
      userId: 'student-1',
      concept: 'Równania liniowe',
      memoryType: 'mastery',
      description: 'Samodzielnie i bezbłędnie rozwiązał równanie liniowe z redukcją.',
      occurrenceCount: 1,
    });

    const updatedMemories = await memoryRepo.getCachedSessionMemories('student-1', 'Równania');
    expect(updatedMemories).toHaveLength(1);
    expect(updatedMemories[0].memoryType).toBe('mastery');
  });
});
