'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import { TutorPanel } from '@/components/chat/TutorPanel';

// Dynamic import for Tldraw to prevent SSR window issues
const TldrawCanvas = dynamic(
  () => import('@/components/canvas/TldrawCanvas').then((m) => m.TldrawCanvas),
  { ssr: false }
);

export default function CanvasPage({ params }: { params: Promise<{ id: string }> }) {
  const [resolvedParams, setResolvedParams] = React.useState<{ id: string } | null>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [initialContextHint, setInitialContextHint] = useState<string | undefined>();

  React.useEffect(() => {
    params.then(setResolvedParams);
  }, [params]);

  if (!resolvedParams) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-50 text-slate-500 text-sm">
        Ładowanie tablicy...
      </div>
    );
  }

  const handleOpenChatWithContext = (context: { hint?: string }) => {
    setInitialContextHint(context.hint);
    setIsChatOpen(true);
  };

  return (
    <div className="flex w-full h-screen overflow-hidden bg-slate-900">
      <div className="flex-1 relative h-full">
        <TldrawCanvas
          projectId={resolvedParams.id}
          isChatOpen={isChatOpen}
          onToggleChat={() => setIsChatOpen((prev) => !prev)}
          onOpenChatWithContext={handleOpenChatWithContext}
        />
      </div>

      {isChatOpen && (
        <TutorPanel
          isOpen={isChatOpen}
          onClose={() => setIsChatOpen(false)}
          initialContextHint={initialContextHint}
        />
      )}
    </div>
  );
}
