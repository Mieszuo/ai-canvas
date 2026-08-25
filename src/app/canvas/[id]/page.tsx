'use client';

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { TutorPanel } from '@/components/chat/TutorPanel';
import type { StepContext } from '@/lib/types/education';

// Dynamic import for Tldraw to prevent SSR window issues
const TldrawCanvas = dynamic(
  () => import('@/components/canvas/TldrawCanvas').then((m) => m.TldrawCanvas),
  { ssr: false }
);

export default function CanvasPage({ params }: { params: Promise<{ id: string }> }) {
  const [resolvedParams, setResolvedParams] = React.useState<{ id: string } | null>(null);
  const [isChatOpen, setIsChatOpen] = useState(true); // Default open on new board to set up goal
  const [taskGoal, setTaskGoal] = useState<string>('');
  const [initialContextHint, setInitialContextHint] = useState<string | undefined>();
  const [recentSteps, setRecentSteps] = useState<StepContext[]>([]);

  useEffect(() => {
    params.then((p) => {
      setResolvedParams(p);

      if (typeof window !== 'undefined') {
        const savedGoal = localStorage.getItem(`ai_canvas_task_goal_${p.id}`);
        if (savedGoal) {
          setTaskGoal(savedGoal);
        }

        const savedChat = localStorage.getItem('ai_canvas_chat_open');
        if (savedChat !== null) {
          setIsChatOpen(savedChat === 'true');
        } else {
          // If fresh session without task, keep chat open to welcome the student
          setIsChatOpen(!savedGoal);
        }
      }
    });
  }, [params]);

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
