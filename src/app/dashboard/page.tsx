'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';
import { TemplateCarousel } from '@/components/dashboard/TemplateCarousel';
import { ProjectGrid, ProjectItem } from '@/components/dashboard/ProjectGrid';
import { OnboardingModal } from '@/components/onboarding/OnboardingModal';
import { MathTemplate } from '@/lib/templates/math-templates';
import { ProjectsRepository } from '@/lib/db/projects-repository';
import { createClient } from '@/lib/db/supabase-browser';

export default function DashboardPage() {
  const router = useRouter();
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentUserId, setCurrentUserId] = useState<string>('guest-user');

  const supabase = createClient();
  const projectsRepo = useMemo(() => new ProjectsRepository(), []);

  // Instant 0ms initial state read from localStorage
  const [projects, setProjects] = useState<ProjectItem[]>(() => {
    if (typeof window !== 'undefined') {
      const records = projectsRepo.listLocalProjectsSync('guest-user');
      return records.map((p) => ({
        id: p.id,
        title: p.title,
        category: p.category,
        thumbnailUrl: p.thumbnailUrl,
        updatedAt: new Date(p.updatedAt).toLocaleDateString([], {
          day: '2-digit',
          month: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
        }),
      }));
    }
    return [];
  });

  const loadUserAndProjects = useCallback(async () => {
    // 1. Instant local read (0ms)
    const localRecords = projectsRepo.listLocalProjectsSync(currentUserId);
    setProjects(
      localRecords.map((p) => ({
        id: p.id,
        title: p.title,
        category: p.category,
        thumbnailUrl: p.thumbnailUrl,
        updatedAt: new Date(p.updatedAt).toLocaleDateString([], {
          day: '2-digit',
          month: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
        }),
      }))
    );

    // 2. Safe background auth & cloud sync without blocking the UI
    try {
      const timeoutPromise = new Promise<{ data: { user: null } }>((resolve) =>
        setTimeout(() => resolve({ data: { user: null } }), 400)
      );
      const authPromise = supabase.auth.getUser().catch(() => ({ data: { user: null } }));
      const res = (await Promise.race([authPromise, timeoutPromise])) as any;

      if (res?.data?.user) {
        const userId = res.data.user.id;
        setCurrentUserId(userId);
        const cloudRecords = await projectsRepo.listProjects(userId);
        setProjects(
          cloudRecords.map((p) => ({
            id: p.id,
            title: p.title,
            category: p.category,
            thumbnailUrl: p.thumbnailUrl,
            updatedAt: new Date(p.updatedAt).toLocaleDateString([], {
              day: '2-digit',
              month: '2-digit',
              hour: '2-digit',
              minute: '2-digit',
            }),
          }))
        );
      }
    } catch {
      // Guest mode stays instant
    }
  }, [projectsRepo, supabase.auth, currentUserId]);

  useEffect(() => {
    loadUserAndProjects();

    // Refresh projects instantly when returning to the tab
    const handleFocus = () => loadUserAndProjects();
    window.addEventListener('focus', handleFocus);

    // Check onboarding
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('ai_canvas_onboarding');
      if (!saved) {
        setIsOnboardingOpen(true);
      }
    }

    return () => window.removeEventListener('focus', handleFocus);
  }, [loadUserAndProjects]);

  const handleCreateNewProject = async (templateTitle?: string) => {
    const newId = `canvas-${Date.now()}`;
    const title = templateTitle || 'Nowa tablica';

    await projectsRepo.saveProject({
      id: newId,
      userId: currentUserId,
      title,
      category: 'Matematyka',
      canvasData: {},
    });

    router.push(`/canvas/${newId}`);
  };

  const handleSelectTemplate = (template: MathTemplate) => {
    handleCreateNewProject(template.title);
  };

  const handleRenameProject = async (id: string, newTitle: string) => {
    await projectsRepo.renameProject(id, newTitle);
    setProjects((prev) =>
      prev.map((p) => (p.id === id ? { ...p, title: newTitle } : p))
    );
  };

  const handleDeleteProject = async (id: string) => {
    await projectsRepo.deleteProject(id);
    setProjects((prev) => prev.filter((p) => p.id !== id));
  };

  const filteredProjects = projects.filter((p) =>
    p.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Onboarding Modal */}
      <OnboardingModal
        isOpen={isOnboardingOpen}
        onComplete={() => setIsOnboardingOpen(false)}
        onClose={() => setIsOnboardingOpen(false)}
      />

      {/* Canva-Style Header */}
      <DashboardHeader
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onNewProject={() => handleCreateNewProject()}
      />

      {/* Main Dashboard Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8 space-y-8">
        {/* Template Carousel */}
        <TemplateCarousel onSelectTemplate={handleSelectTemplate} />

        {/* Project Grid with Instant Renaming & Thumbnails */}
        <ProjectGrid
          projects={filteredProjects}
          onDeleteProject={handleDeleteProject}
          onRenameProject={handleRenameProject}
          onNewProject={() => handleCreateNewProject()}
        />
      </main>
    </div>
  );
}
