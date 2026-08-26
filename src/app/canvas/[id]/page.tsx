'use client';

import React, { useState, useEffect, use } from 'react';
import dynamic from 'next/dynamic';
import { TutorPanel } from '@/components/chat/TutorPanel';
import { getTemplateById } from '@/lib/templates/math-templates';
import type { StepContext } from '@/lib/types/education';

// Dynamic import for Tldraw to prevent SSR window issues
const TldrawCanvas = dynamic(
  () => import('@/components/canvas/TldrawCanvas').then((m) => m.TldrawCanvas),
  { ssr: false }
);

export default function CanvasPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams?: Promise<{ template?: string }>;
}) {
  const resolvedParams = use(params);
  const resolvedSearchParams = searchParams ? use(searchParams) : undefined;

  const [isChatOpen, setIsChatOpen] = useState(true);
  const [taskGoal, setTaskGoal] = useState<string>('');
  const [initialContextHint, setInitialContextHint] = useState<string | undefined>();
  const [recentSteps, setRecentSteps] = useState<StepContext[]>([]);

  useEffect(() => {
    if (typeof window !== 'undefined' && resolvedParams) {
      const id = resolvedParams.id;
      const savedGoal =
        localStorage.getItem(`ai_canvas_task_goal_${id}`) ||
        localStorage.getItem(`ai_canvas_goal_${id}`);

      if (savedGoal) {
        setTaskGoal(savedGoal);
      } else if (resolvedSearchParams?.template) {
        const tmpl = getTemplateById(resolvedSearchParams.template);
        if (tmpl) {
          setTaskGoal(tmpl.taskGoal || tmpl.title);
          localStorage.setItem(`ai_canvas_task_goal_${id}`, tmpl.taskGoal || tmpl.title);
        }
      }

      const savedChat = localStorage.getItem('ai_canvas_chat_open');
      if (savedChat !== null) {
        setIsChatOpen(savedChat === 'true');
      } else {
        setIsChatOpen(!savedGoal);
      }
    }
  }, [resolvedParams, resolvedSearchParams]);

  const handleSetTaskGoal = (goal: string) => {
    setTaskGoal(goal);
    if (resolvedParams && typeof window !== 'undefined') {
      localStorage.setItem(`ai_canvas_task_goal_${resolvedParams.id}`, goal);
    }
  };

  const handleToggleChat = () => {
    setIsChatOpen((prev) => {
      const next = !prev;
      if (typeof window !== 'undefined') {
        localStorage.setItem('ai_canvas_chat_open', String(next));
      }
      return next;
    });
  };

  const handleOpenChatWithContext = (context: { hint?: string; lastLatex?: string }) => {
    setInitialContextHint(context.hint);
    setIsChatOpen(true);
    if (typeof window !== 'undefined') {
      localStorage.setItem('ai_canvas_chat_open', 'true');
    }
  };

  if (!resolvedParams) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-50 text-slate-500 text-sm">
        Ładowanie tablicy...
      </div>
    );
  }

  return (
    <div className="flex w-full h-screen overflow-hidden bg-slate-900">
      <div className="flex-1 relative h-full">
        <TldrawCanvas
          projectId={resolvedParams.id}
          taskGoal={taskGoal}
          onSetTaskGoal={handleSetTaskGoal}
          isChatOpen={isChatOpen}
          onToggleChat={handleToggleChat}
          onOpenChatWithContext={handleOpenChatWithContext}
          onRecentStepsChange={setRecentSteps}
        />
      </div>

      {isChatOpen && (
        <TutorPanel
          isOpen={isChatOpen}
          projectId={resolvedParams.id}
          onClose={() => {
            setIsChatOpen(false);
            if (typeof window !== 'undefined') {
              localStorage.setItem('ai_canvas_chat_open', 'false');
            }
          }}
          taskGoal={taskGoal}
          onSetTaskGoal={handleSetTaskGoal}
          recentSteps={recentSteps}
          initialContextHint={initialContextHint}
        />
      )}
    </div>
  );
}
