'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';
import { TemplateCarousel } from '@/components/dashboard/TemplateCarousel';
import { ProjectGrid, ProjectItem } from '@/components/dashboard/ProjectGrid';
import { OnboardingModal } from '@/components/onboarding/OnboardingModal';
import { SettingsModal } from '@/components/dashboard/SettingsModal';
import { MathTemplate } from '@/lib/templates/math-templates';
import { ProjectsRepository, ProjectRecord } from '@/lib/db/projects-repository';
import { createClient } from '@/lib/db/supabase-browser';

export default function DashboardPage() {
  const router = useRouter();
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentUserId, setCurrentUserId] = useState<string>('guest-user');
  const [projects, setProjects] = useState<ProjectItem[]>([]);

  const supabase = createClient();
  const projectsRepo = React.useMemo(() => new ProjectsRepository(), []);

  const loadUserAndProjects = useCallback(async () => {
    const { data } = await supabase.auth.getUser();
    const userId = data.user ? data.user.id : 'guest-user';
    setCurrentUserId(userId);

    const projectRecords = await projectsRepo.listProjects(userId);
    if (projectRecords.length === 0) {
      // Default demo project for fresh view
      setProjects([
        {
          id: 'demo-equations',
          title: 'Równania liniowe — Zadanie 1',
          category: 'Matematyka',
          updatedAt: 'Przed chwilą',
        },
      ]);
    } else {
      setProjects(
        projectRecords.map((p) => ({
          id: p.id,
          title: p.title,
          category: p.category,
          updatedAt: new Date(p.updatedAt).toLocaleDateString([], {
            day: '2-digit',
            month: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
          }),
        }))
      );
    }
  }, [projectsRepo, supabase.auth]);

  useEffect(() => {
    loadUserAndProjects();

    // Check onboarding
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('ai_canvas_onboarding');
      if (!saved) {
        setIsOnboardingOpen(true);
      }
    }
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

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => {
          setIsSettingsOpen(false);
          loadUserAndProjects();
        }}
      />

      {/* Canva-Style Header */}
      <DashboardHeader
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onNewProject={() => handleCreateNewProject()}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      {/* Main Dashboard Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8 space-y-8">
        {/* Template Carousel */}
        <TemplateCarousel onSelectTemplate={handleSelectTemplate} />

        {/* Project Grid */}
        <ProjectGrid
          projects={filteredProjects}
          onDeleteProject={handleDeleteProject}
          onNewProject={() => handleCreateNewProject()}
        />
      </main>
    </div>
  );
}
