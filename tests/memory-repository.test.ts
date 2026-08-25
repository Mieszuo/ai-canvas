import { describe, it, expect, beforeEach } from 'vitest';
import { MemoryRepository, LocalStorageMemoryAdapter } from '@/lib/db/memory-repository';
import type { StudentMemory } from '@/lib/types/memory';

describe('Memory Repository & Session Cache', () => {
  let adapter: LocalStorageMemoryAdapter;
  let repo: MemoryRepository;

  beforeEach(() => {
    adapter = new LocalStorageMemoryAdapter();
    repo = new MemoryRepository(adapter);
  });

  it('stores and retrieves cached session memories for user and topic', async () => {
    const memory: Omit<StudentMemory, 'id' | 'lastDetectedAt'> = {
      userId: 'user-1',
      concept: 'Równania liniowe',
      memoryType: 'weakness',
      description: 'Gubi minus przy przenoszeniu na drugą stronę',
      occurrenceCount: 2,
    };

    await repo.saveStudentMemory(memory);

    const cached = await repo.getCachedSessionMemories('user-1', 'Równania liniowe');
    expect(cached).toHaveLength(1);
    expect(cached[0].description).toContain('Gubi minus');
    expect(cached[0].occurrenceCount).toBe(2);
  });

  it('deduplicates and increments occurrence count on existing concept', async () => {
    const mem1 = {
      userId: 'user-1',
      concept: 'Dzielenie przez zero',
      memoryType: 'misconception' as const,
      description: 'Próbuje dzielić obie strony przez zero bez założeń',
      occurrenceCount: 1,
    };

    await repo.saveStudentMemory(mem1);
    await repo.saveStudentMemory(mem1);

    const list = await repo.getCachedSessionMemories('user-1', 'Dzielenie przez zero');
    expect(list).toHaveLength(1);
    expect(list[0].occurrenceCount).toBe(2);
  });

  it('limits cached memories to top 5 to protect token context', async () => {
    for (let i = 1; i <= 8; i++) {
      await repo.saveStudentMemory({
        userId: 'user-1',
        concept: `Algebra topic ${i}`,
        memoryType: 'weakness',
        description: `Weakness pattern ${i}`,
        occurrenceCount: i,
      });
    }

    const cached = await repo.getCachedSessionMemories('user-1', 'Algebra');
    expect(cached.length).toBeLessThanOrEqual(5);
    // Highest occurrences first
    expect(cached[0].occurrenceCount).toBe(8);
  });
});
