'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';
import { TemplateCarousel } from '@/components/dashboard/TemplateCarousel';
import { ProjectGrid, ProjectItem } from '@/components/dashboard/ProjectGrid';
import { OnboardingModal } from '@/components/onboarding/OnboardingModal';
import { MathTemplate, getTemplatesForUser, EducationLevel } from '@/lib/templates/math-templates';
import { ProjectsRepository } from '@/lib/db/projects-repository';
import { createClient } from '@/lib/db/supabase-browser';

const EDUCATION_LEVEL_LABELS: Record<string, string> = {
  primary: 'Szkoła Podstawowa',
  secondary_basic: 'Średnia (Podstawa)',
  secondary_extended: 'Średnia (Rozszerzenie)',
  higher: 'Studia Wyższe',
};

export default function DashboardPage() {
  const router = useRouter();
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentUserId, setCurrentUserId] = useState<string>('guest-user');
  const [isMounted, setIsMounted] = useState(false);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [userSubjects, setUserSubjects] = useState<string[]>(['math']);
  const [userEducationLevel, setUserEducationLevel] = useState<EducationLevel>('secondary_basic');

  const supabase = createClient();
  const projectsRepo = useMemo(() => new ProjectsRepository(), []);

  // Compute personalized templates matching onboarding choices
  const personalizedTemplates = useMemo(() => {
    return getTemplatesForUser(userSubjects, userEducationLevel);
  }, [userSubjects, userEducationLevel]);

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

    // Read user onboarding preferences from localStorage
    if (typeof window !== 'undefined') {
      const rawPrefs = localStorage.getItem('ai_canvas_onboarding');
      if (rawPrefs) {
        try {
          const parsed = JSON.parse(rawPrefs);
          if (parsed.subjects && Array.isArray(parsed.subjects)) {
            setUserSubjects(parsed.subjects);
          }
          if (parsed.educationLevel) {
            setUserEducationLevel(parsed.educationLevel);
          }
        } catch {}
      }
    }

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
    setIsMounted(true);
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

  const handleCreateNewProject = async (template?: MathTemplate) => {
    const newId = `canvas-${Date.now()}`;
    const title = template?.title || 'Nowa tablica';
    const taskGoal = template?.taskGoal || (template?.title !== 'Pusta tablica' ? template?.title : '');

    // Pre-populate tldraw canvas document with the template's initial formula/text shape!
    let initialCanvasData: Record<string, unknown> = {};
    if (template && (template.initialText || template.sampleFormula) && template.id !== 'blank-canvas') {
      const formulaText = template.initialText || template.sampleFormula;
      const shapeId = `shape:initial_formula_${Date.now()}`;

      initialCanvasData = {
        schema: {
          schemaVersion: 2,
          sequences: {},
        },
        store: {
          [shapeId]: {
            id: shapeId,
            typeName: 'shape',
            type: 'text',
            x: 200,
            y: 180,
            props: {
              text: formulaText,
              size: 'm',
              font: 'draw',
              color: 'black',
              align: 'start',
            },
          },
        },
      };
    }

    // Save initial goal and chat context in localStorage
    if (typeof window !== 'undefined') {
      if (taskGoal) {
        localStorage.setItem(`ai_canvas_goal_${newId}`, taskGoal);
      }

      if (template && template.id !== 'blank-canvas') {
        const welcomeMsg = {
          id: 'welcome',
          role: 'assistant',
          content: `Cześć! Rozpoczynamy zadanie: **${template.title}**.\n${template.description}\n\nTreść początkowa została przygotowana na tablicy. Rozwiązuj zadanie krok po kroku, a będę czuwać nad Twoim tokiem myślenia!`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        localStorage.setItem(`ai_canvas_chat_history_${newId}`, JSON.stringify([welcomeMsg]));
      }
    }

    await projectsRepo.saveProject({
      id: newId,
      userId: currentUserId,
      title,
      category: template?.category || 'Matematyka',
      canvasData: initialCanvasData,
    });

    router.push(`/canvas/${newId}`);
  };

  const handleSelectTemplate = (template: MathTemplate) => {
    handleCreateNewProject(template);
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
        onComplete={(prefs) => {
          setIsOnboardingOpen(false);
          if (prefs.subjects) setUserSubjects(prefs.subjects);
          if (prefs.educationLevel) setUserEducationLevel(prefs.educationLevel as EducationLevel);
        }}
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
        {/* Template Carousel Matching User Preferences */}
        <TemplateCarousel
          templates={personalizedTemplates}
          userEducationLevelLabel={EDUCATION_LEVEL_LABELS[userEducationLevel]}
          onSelectTemplate={handleSelectTemplate}
        />

        {/* Project Grid with Instant Renaming & Thumbnails */}
        <ProjectGrid
          projects={filteredProjects}
          isMounted={isMounted}
          onDeleteProject={handleDeleteProject}
          onRenameProject={handleRenameProject}
          onNewProject={() => handleCreateNewProject()}
        />
      </main>
    </div>
  );
}
