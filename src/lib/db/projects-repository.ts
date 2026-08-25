import { createClient } from './supabase-browser';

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
    try {
      const { data, error } = await this.supabase
        .from('projects')
        .select('*')
        .eq('user_id', userId)
        .order('updated_at', { ascending: false });

      if (error || !data) {
        return this.getLocalProjects(userId);
      }

      return data.map((d) => ({
        id: d.id,
        userId: d.user_id,
        title: d.title,
        category: d.category || 'Matematyka',
        canvasData: d.canvas_data || {},
        thumbnailUrl: d.thumbnail_url,
        createdAt: d.created_at,
        updatedAt: d.updated_at,
      }));
    } catch {
      return this.getLocalProjects(userId);
    }
  }

  async getProject(id: string): Promise<ProjectRecord | null> {
    try {
      const { data, error } = await this.supabase
        .from('projects')
        .select('*')
        .eq('id', id)
        .single();

      if (error || !data) {
        return this.getLocalProject(id);
      }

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
    } catch {
      return this.getLocalProject(id);
    }
  }

  async saveProject(project: {
    id?: string;
    userId: string;
    title: string;
    category?: string;
    canvasData: Record<string, unknown>;
  }): Promise<string> {
    const id = project.id || `proj-${Date.now()}`;
    const payload = {
      id,
      user_id: project.userId,
      title: project.title,
      category: project.category || 'Matematyka',
      canvas_data: project.canvasData,
      updated_at: new Date().toISOString(),
    };

    try {
      const { error } = await this.supabase.from('projects').upsert(payload);
      if (error) {
        this.saveLocalProject(payload);
      }
    } catch {
      this.saveLocalProject(payload);
    }

    return id;
  }

  async deleteProject(id: string): Promise<boolean> {
    try {
      const { error } = await this.supabase.from('projects').delete().eq('id', id);
      this.deleteLocalProject(id);
      return !error;
    } catch {
      this.deleteLocalProject(id);
      return true;
    }
  }

  // --- LocalStorage Fallback for Offline / Guest Mode ---
  private getLocalProjects(userId: string): ProjectRecord[] {
    if (typeof window === 'undefined') return [];
    try {
      const raw = localStorage.getItem(`ai_canvas_projects_${userId}`);
      return raw ? JSON.parse(raw) : [];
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
    } catch {
      // Ignored
    }
  }
}
