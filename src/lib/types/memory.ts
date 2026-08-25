export type MemoryType =
  | 'misconception'
  | 'weakness'
  | 'strength'
  | 'habit'
  | 'preference'
  | 'mastery';

export interface StudentMemory {
  id: string;
  userId: string;
  concept: string;
  memoryType: MemoryType;
  description: string;
  occurrenceCount: number;
  embedding?: number[];
  lastDetectedAt: string;
}

export interface UserLearningProfile {
  userId: string;
  email?: string;
  fullName?: string;
  subjects: string[];
  educationLevel: 'primary' | 'secondary_basic' | 'secondary_extended' | 'higher';
  tutorStyle: 'socratic' | 'practical' | 'subtle';
  liveSensitivity: 'active' | 'balanced' | 'hud_only';
  onboardingCompleted: boolean;
  createdAt: string;
  updatedAt: string;
}
