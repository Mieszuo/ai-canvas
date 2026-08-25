import { createClient, isSupabaseConfigured } from './supabase-browser';

export interface ProjectRecord {
  id: string;
  userId: string;
  title: string;
  category: string;
  canvasData: Record<string, unknown>;
  thumbnailUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export class ProjectsRepository {
  private supabase = createClient();

  async listProjects(userId: string): Promise<ProjectRecord[]> {
    // 1. Instant local read
    const local = this.getLocalProjects(userId);

    // 2. If Supabase configured, attempt fetch with fast timeout
    if (isSupabaseConfigured()) {
      try {
        const timeoutPromise = new Promise<{ data: null; error: true }>((resolve) =>
          setTimeout(() => resolve({ data: null, error: true }), 800)
        );
        const dbPromise = Promise.resolve(
          this.supabase
            .from('projects')
            .select('*')
            .eq('user_id', userId)
            .order('updated_at', { ascending: false })
        );

        const { data, error } = (await Promise.race([dbPromise, timeoutPromise])) as any;

        if (!error && data && data.length > 0) {
          return data.map((d: any) => ({
            id: d.id,
            userId: d.user_id,
            title: d.title,
            category: d.category || 'Matematyka',
            canvasData: d.canvas_data || {},
            thumbnailUrl: d.thumbnail_url,
            createdAt: d.created_at,
            updatedAt: d.updated_at,
          }));
        }
      } catch {
        // Fallback to local
      }
    }

    return local;
  }

  async getProject(id: string): Promise<ProjectRecord | null> {
    const local = this.getLocalProject(id);
    if (local) return local;

    if (isSupabaseConfigured()) {
      try {
        const { data, error } = (await this.supabase
          .from('projects')
          .select('*')
          .eq('id', id)
          .single()) as any;

        if (!error && data) {
          return {
            id: data.id,
            userId: data.user_id,
            title: data.title,
            category: data.category || 'Matematyka',
            canvasData: data.canvas_data || {},
            thumbnailUrl: data.thumbnail_url,
            createdAt: data.created_at,
            updatedAt: data.updated_at,
          };
        }
      } catch {
        // Fallback to local
      }
    }

    return null;
  }

  async saveProject(project: {
    id?: string;
    userId: string;
    title: string;
    category?: string;
    canvasData: Record<string, unknown>;
  }): Promise<string> {
    const id = project.id || `canvas-${Date.now()}`;
    const payload = {
      id,
      user_id: project.userId,
      title: project.title,
      category: project.category || 'Matematyka',
      canvas_data: project.canvasData,
      updated_at: new Date().toISOString(),
    };

    // 1. Save locally IMMEDIATELY (instant 0ms)
    this.saveLocalProject(payload);

    // 2. Sync to cloud in background if configured
    if (isSupabaseConfigured()) {
      Promise.resolve(this.supabase.from('projects').upsert(payload)).catch(() => {});
    }

    return id;
  }

  async deleteProject(id: string): Promise<boolean> {
    this.deleteLocalProject(id);

    if (isSupabaseConfigured()) {
      Promise.resolve(this.supabase.from('projects').delete().eq('id', id)).catch(() => {});
    }

    return true;
  }

  // --- LocalStorage Fallback for Offline / Guest Mode ---
  private getLocalProjects(userId: string): ProjectRecord[] {
    if (typeof window === 'undefined') return [];
    try {
      const raw = localStorage.getItem(`ai_canvas_projects_${userId}`);
      if (raw) return JSON.parse(raw);
      // Check global projects
      const globalRaw = localStorage.getItem('ai_canvas_projects_guest-user');
      return globalRaw ? JSON.parse(globalRaw) : [];
    } catch {
      return [];
    }
  }

  private getLocalProject(id: string): ProjectRecord | null {
    if (typeof window === 'undefined') return null;
    try {
      const raw = localStorage.getItem(`ai_canvas_project_doc_${id}`);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  private saveLocalProject(payload: {
    id: string;
    user_id: string;
    title: string;
    category: string;
    canvas_data: Record<string, unknown>;
    updated_at: string;
  }) {
    if (typeof window === 'undefined') return;
    try {
      const record: ProjectRecord = {
        id: payload.id,
        userId: payload.user_id,
        title: payload.title,
        category: payload.category,
        canvasData: payload.canvas_data,
        createdAt: new Date().toISOString(),
        updatedAt: payload.updated_at,
      };
      localStorage.setItem(`ai_canvas_project_doc_${payload.id}`, JSON.stringify(record));

      const existing = this.getLocalProjects(payload.user_id);
      const filtered = existing.filter((p) => p.id !== payload.id);
      localStorage.setItem(
        `ai_canvas_projects_${payload.user_id}`,
        JSON.stringify([record, ...filtered])
      );
    } catch {
      // Ignored
    }
  }

  private deleteLocalProject(id: string) {
    if (typeof window === 'undefined') return;
    try {
      localStorage.removeItem(`ai_canvas_project_doc_${id}`);
      const raw = localStorage.getItem('ai_canvas_projects_guest-user');
      if (raw) {
        const list: ProjectRecord[] = JSON.parse(raw);
        localStorage.setItem(
          'ai_canvas_projects_guest-user',
          JSON.stringify(list.filter((p) => p.id !== id))
        );
      }
    } catch {
      // Ignored
    }
  }
}
