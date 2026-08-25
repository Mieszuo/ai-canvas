'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';
import { TemplateCarousel } from '@/components/dashboard/TemplateCarousel';
import { ProjectGrid, ProjectItem } from '@/components/dashboard/ProjectGrid';
import { OnboardingModal } from '@/components/onboarding/OnboardingModal';
import { MathTemplate } from '@/lib/templates/math-templates';

export default function DashboardPage() {
  const router = useRouter();
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [projects, setProjects] = useState<ProjectItem[]>([
    {
      id: 'demo-equations',
      title: 'Równania liniowe — Zadanie 1',
      category: 'Matematyka',
      updatedAt: 'Przed chwilą',
    },
  ]);

  useEffect(() => {
    // Check if onboarding was completed before
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('ai_canvas_onboarding');
      if (!saved) {
        setIsOnboardingOpen(true);
      }
    }
  }, []);

  const handleCreateNewProject = (templateTitle?: string) => {
    const newId = `canvas-${Date.now()}`;
    const newProj: ProjectItem = {
      id: newId,
      title: templateTitle || 'Nowa tablica',
      category: 'Matematyka',
      updatedAt: 'Przed chwilą',
    };
    setProjects((prev) => [newProj, ...prev]);
    router.push(`/canvas/${newId}`);
  };

  const handleSelectTemplate = (template: MathTemplate) => {
    handleCreateNewProject(template.title);
  };

  const handleDeleteProject = (id: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== id));
  };

  const filteredProjects = projects.filter((p) =>
    p.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Onboarding Modal for First Time Visitors */}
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
        onOpenSettings={() => setIsOnboardingOpen(true)}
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
