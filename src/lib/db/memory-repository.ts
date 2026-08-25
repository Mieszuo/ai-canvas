import type { StudentMemory } from '../types/memory';

export interface MemoryAdapter {
  save(memory: Omit<StudentMemory, 'id' | 'lastDetectedAt'>): Promise<StudentMemory>;
  getByUser(userId: string): Promise<StudentMemory[]>;
}

export class LocalStorageMemoryAdapter implements MemoryAdapter {
  private inMemoryStore: Map<string, StudentMemory> = new Map();

  async save(memory: Omit<StudentMemory, 'id' | 'lastDetectedAt'>): Promise<StudentMemory> {
    // Generate deterministic key for concept + userId + memoryType to deduplicate
    const key = `${memory.userId}:${memory.concept.toLowerCase().trim()}:${memory.memoryType}`;
    const existing = this.inMemoryStore.get(key);

    const record: StudentMemory = {
      id: existing ? existing.id : `mem-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      userId: memory.userId,
      concept: memory.concept,
      memoryType: memory.memoryType,
      description: memory.description,
      occurrenceCount: existing ? existing.occurrenceCount + memory.occurrenceCount : memory.occurrenceCount,
      embedding: memory.embedding,
      lastDetectedAt: new Date().toISOString(),
    };

    this.inMemoryStore.set(key, record);
    return record;
  }

  async getByUser(userId: string): Promise<StudentMemory[]> {
    const list: StudentMemory[] = [];
    for (const mem of this.inMemoryStore.values()) {
      if (mem.userId === userId) {
        list.push(mem);
      }
    }
    return list;
  }
}

export class MemoryRepository {
  private adapter: MemoryAdapter;

  constructor(adapter?: MemoryAdapter) {
    this.adapter = adapter || new LocalStorageMemoryAdapter();
  }

  /**
   * Retrieves top 3-5 relevant memories for session start (cached per session)
   */
  async getCachedSessionMemories(userId: string, topic?: string): Promise<StudentMemory[]> {
    const all = await this.adapter.getByUser(userId);

    let filtered = all;
    if (topic) {
      const lowerTopic = topic.toLowerCase();
      filtered = all.filter(
        (m) =>
          m.concept.toLowerCase().includes(lowerTopic) ||
          m.description.toLowerCase().includes(lowerTopic)
      );
      if (filtered.length === 0) {
        filtered = all; // Fallback to general memories
      }
    }

    // Sort by occurrence count descending (highest priority) and slice to top 5
    return filtered
      .sort((a, b) => b.occurrenceCount - a.occurrenceCount)
      .slice(0, 5);
  }

  /**
   * Persists a student memory observation with deduplication
   */
  async saveStudentMemory(
    memory: Omit<StudentMemory, 'id' | 'lastDetectedAt'>
  ): Promise<StudentMemory> {
    return this.adapter.save(memory);
  }
}
