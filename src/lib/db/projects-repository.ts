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

  listLocalProjectsSync(userId = 'guest-user'): ProjectRecord[] {
    return this.getLocalProjects(userId);
  }

  async listProjects(userId: string): Promise<ProjectRecord[]> {
    // 1. Instant local read across all storage keys (0ms)
    const local = this.getLocalProjects(userId);

    // 2. If guest user, return local projects instantly without network roundtrips
    if (!userId || userId === 'guest-user') {
      return local;
    }

    // 3. If authenticated user and Supabase configured, fetch cloud projects in background
    if (isSupabaseConfigured()) {
      try {
        const timeoutPromise = new Promise<{ data: null; error: true }>((resolve) =>
          setTimeout(() => resolve({ data: null, error: true }), 600)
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
          const cloudProjects: ProjectRecord[] = data.map((d: any) => ({
            id: d.id,
            userId: d.user_id,
            title: d.title,
            category: d.category || 'Matematyka',
            canvasData: d.canvas_data || {},
            thumbnailUrl: d.thumbnail_url,
            createdAt: d.created_at,
            updatedAt: d.updated_at,
          }));

          // Merge local and cloud, deduplicating by ID
          const mergedMap = new Map<string, ProjectRecord>();
          local.forEach((p) => mergedMap.set(p.id, p));
          cloudProjects.forEach((p) => mergedMap.set(p.id, p));

          const all = Array.from(mergedMap.values());
          all.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
          return all;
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
    thumbnailUrl?: string;
  }): Promise<string> {
    const id = project.id || `canvas-${Date.now()}`;
    const payload = {
      id,
      user_id: project.userId || 'guest-user',
      title: project.title || 'Nowa tablica',
      category: project.category || 'Matematyka',
      canvas_data: project.canvasData || {},
      thumbnail_url: project.thumbnailUrl,
      updated_at: new Date().toISOString(),
    };

    // 1. Save locally IMMEDIATELY (instant 0ms)
    this.saveLocalProject(payload);

    // 2. Sync to cloud in background if configured and not guest
    if (isSupabaseConfigured() && payload.user_id !== 'guest-user') {
      Promise.resolve(this.supabase.from('projects').upsert(payload)).catch(() => {});
    }

    return id;
  }

  async renameProject(id: string, newTitle: string): Promise<boolean> {
    const existing = await this.getProject(id);
    if (!existing) return false;

    await this.saveProject({
      ...existing,
      title: newTitle,
    });
    return true;
  }

  async updateCategory(id: string, newCategory: string): Promise<boolean> {
    const existing = await this.getProject(id);
    if (!existing) return false;

    await this.saveProject({
      ...existing,
      category: newCategory,
    });
    return true;
  }

  async deleteProject(id: string): Promise<boolean> {
    this.deleteLocalProject(id);

    if (isSupabaseConfigured()) {
      Promise.resolve(this.supabase.from('projects').delete().eq('id', id)).catch(() => {});
    }

    return true;
  }

  // --- LocalStorage Fallback for 100% Guaranteed Instant (0ms) Persistence ---
  private getLocalProjects(userId: string): ProjectRecord[] {
    if (typeof window === 'undefined') return [];
    try {
      const projectsMap = new Map<string, ProjectRecord>();

      // 1. Scan all direct project documents in localStorage
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('ai_canvas_project_doc_')) {
          try {
            const raw = localStorage.getItem(key);
            if (raw) {
              const doc = JSON.parse(raw);
              if (doc && doc.id) {
                projectsMap.set(doc.id, doc);
              }
            }
          } catch {
            // Ignored
          }
        }
      }

      // 2. Also scan array lists
      const userListRaw = localStorage.getItem(`ai_canvas_projects_${userId}`);
      if (userListRaw) {
        try {
          const list: ProjectRecord[] = JSON.parse(userListRaw);
          list.forEach((p) => p && p.id && projectsMap.set(p.id, p));
        } catch {}
      }

      const guestListRaw = localStorage.getItem('ai_canvas_projects_guest-user');
      if (guestListRaw) {
        try {
          const list: ProjectRecord[] = JSON.parse(guestListRaw);
          list.forEach((p) => p && p.id && projectsMap.set(p.id, p));
        } catch {}
      }

      const all = Array.from(projectsMap.values());
      all.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
      return all;
    } catch {
      return [];
    }
  }

  private getLocalProject(id: string): ProjectRecord | null {
    if (typeof window === 'undefined') return null;
    try {
      const raw = localStorage.getItem(`ai_canvas_project_doc_${id}`);
      if (raw) return JSON.parse(raw);

      // Check lists
      const all = this.getLocalProjects('guest-user');
      return all.find((p) => p.id === id) || null;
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
    thumbnail_url?: string;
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
        thumbnailUrl: payload.thumbnail_url,
        createdAt: new Date().toISOString(),
        updatedAt: payload.updated_at,
      };

      // 1. Save single doc
      localStorage.setItem(`ai_canvas_project_doc_${payload.id}`, JSON.stringify(record));

      // 2. Update user list
      const existing = this.getLocalProjects(payload.user_id);
      const filtered = existing.filter((p) => p.id !== payload.id);
      localStorage.setItem(
        `ai_canvas_projects_${payload.user_id}`,
        JSON.stringify([record, ...filtered])
      );
      localStorage.setItem(
        'ai_canvas_projects_guest-user',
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
