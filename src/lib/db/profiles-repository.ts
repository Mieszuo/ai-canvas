import { createClient } from './supabase-browser';
import type { UserLearningProfile } from '../types/memory';

export class ProfilesRepository {
  private supabase = createClient();

  async getProfile(userId: string): Promise<UserLearningProfile | null> {
    try {
      const { data, error } = await this.supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error || !data) return null;

      return {
        userId: data.id,
        email: data.email,
        fullName: data.full_name,
        subjects: data.subjects || ['math'],
        educationLevel: data.education_level || 'secondary_basic',
        tutorStyle: data.tutor_style || 'socratic',
        liveSensitivity: data.live_sensitivity || 'balanced',
        onboardingCompleted: Boolean(data.onboarding_completed),
        createdAt: data.created_at,
        updatedAt: data.updated_at,
      };
    } catch {
      return null;
    }
  }

  async updateProfile(
    userId: string,
    updates: Partial<Omit<UserLearningProfile, 'userId' | 'createdAt' | 'updatedAt'>>
  ): Promise<boolean> {
    try {
      const { error } = await this.supabase
        .from('profiles')
        .update({
          education_level: updates.educationLevel,
          tutor_style: updates.tutorStyle,
          live_sensitivity: updates.liveSensitivity,
          onboarding_completed: updates.onboardingCompleted,
          updated_at: new Date().toISOString(),
        })
        .eq('id', userId);

      return !error;
    } catch {
      return false;
    }
  }
}
