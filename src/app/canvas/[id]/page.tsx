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
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [initialContextHint, setInitialContextHint] = useState<string | undefined>();
  const [recentSteps, setRecentSteps] = useState<StepContext[]>([]);

  useEffect(() => {
    params.then(setResolvedParams);

    // Restore chat open state from localStorage
    if (typeof window !== 'undefined') {
      const savedChat = localStorage.getItem('ai_canvas_chat_open');
      if (savedChat === 'true') {
        setIsChatOpen(true);
      }
    }
  }, [params]);

  const handleToggleChat = () => {
    setIsChatOpen((prev) => {
      const next = !prev;
      if (typeof window !== 'undefined') {
        localStorage.setItem('ai_canvas_chat_open', String(next));
      }
      return next;
    });
  };

  const handleOpenChatWithContext = (context: { hint?: string }) => {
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
          isChatOpen={isChatOpen}
          onToggleChat={handleToggleChat}
          onOpenChatWithContext={handleOpenChatWithContext}
          onRecentStepsChange={setRecentSteps}
        />
      </div>

      {isChatOpen && (
        <TutorPanel
          isOpen={isChatOpen}
          onClose={() => {
            setIsChatOpen(false);
            if (typeof window !== 'undefined') {
              localStorage.setItem('ai_canvas_chat_open', 'false');
            }
          }}
          recentSteps={recentSteps}
          initialContextHint={initialContextHint}
        />
      )}
    </div>
  );
}
