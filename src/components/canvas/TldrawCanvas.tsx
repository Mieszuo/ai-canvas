'use client';

import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Tldraw, Editor, getSnapshot, loadSnapshot } from '@tldraw/tldraw';
import { LiveHUD, HUDStatus } from './LiveHUD';
import { CanvasBadgeOverlay } from './CanvasBadgeOverlay';
import { CanvasTopBar } from './CanvasTopBar';
import { useStrokeDebounce } from '../../hooks/use-stroke-debounce';
import { SentryEvaluator } from '../../lib/ai/sentry-evaluator';
import { MockAIModel } from '../../lib/ai/mock-model';
import { ProjectsRepository } from '../../lib/db/projects-repository';
import { createClient } from '../../lib/db/supabase-browser';
import type { CanvasMarker } from '../../lib/types/canvas';
import type { StepContext } from '../../lib/types/education';
import type { StudentMemory } from '../../lib/types/memory';

export interface TldrawCanvasProps {
  projectId: string;
  initialTitle?: string;
  taskGoal?: string;
  onSetTaskGoal?: (goal: string) => void;
  cachedMemories?: StudentMemory[];
  onOpenChatWithContext?: (context: { lastLatex?: string; hint?: string }) => void;
  isChatOpen: boolean;
  onToggleChat: () => void;
  onRecentStepsChange?: (steps: StepContext[]) => void;
}

export const TldrawCanvas: React.FC<TldrawCanvasProps> = ({
  projectId,
  initialTitle = 'Równania i obliczenia',
  taskGoal,
  onSetTaskGoal,
  cachedMemories = [],
  onOpenChatWithContext,
  isChatOpen,
  onToggleChat,
  onRecentStepsChange,
}) => {
  const [title, setTitle] = useState(initialTitle);
  const [isLiveActive, setIsLiveActive] = useState(true);
  const [interventionMode, setInterventionMode] = useState<'quiet' | 'active'>('quiet');
  const [hudStatus, setHudStatus] = useState<HUDStatus>('idle');
  const [currentHint, setCurrentHint] = useState<string | undefined>();
  const [recognizedLatex, setRecognizedLatex] = useState<string | undefined>();
  const [markers, setMarkers] = useState<CanvasMarker[]>([]);
  const [editorInstance, setEditorInstance] = useState<Editor | null>(null);

  const editorRef = useRef<Editor | null>(null);
  const isEvaluatingRef = useRef(false);
  const recentStepsRef = useRef<StepContext[]>([]);
  const sentryEvaluatorRef = useRef<SentryEvaluator>(
    new SentryEvaluator(new MockAIModel())
  );
  const projectsRepoRef = useRef(new ProjectsRepository());
  const supabase = createClient();

  // Restore live settings and project data on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedLive = localStorage.getItem('ai_canvas_live_active');
      if (savedLive !== null) {
        setIsLiveActive(savedLive === 'true');
      }
      const savedMode = localStorage.getItem('ai_canvas_intervention_mode') as 'quiet' | 'active';
      if (savedMode === 'quiet' || savedMode === 'active') {
        setInterventionMode(savedMode);
      }
    }

    projectsRepoRef.current.getProject(projectId).then((record) => {
      if (record) {
        setTitle(record.title);
        if (editorRef.current && record.canvasData && Object.keys(record.canvasData).length > 0) {
          try {
            loadSnapshot(editorRef.current.store, record.canvasData as any);
          } catch {
            // Ignored if snapshot is empty
          }
        }
      }
    });
  }, [projectId]);

  const handleToggleLive = () => {
    setIsLiveActive((prev) => {
      const next = !prev;
      if (typeof window !== 'undefined') {
        localStorage.setItem('ai_canvas_live_active', String(next));
      }
      return next;
    });
  };

  const handleToggleInterventionMode = () => {
    setInterventionMode((prev) => {
      const next = prev === 'quiet' ? 'active' : 'quiet';
      if (typeof window !== 'undefined') {
        localStorage.setItem('ai_canvas_intervention_mode', next);
      }
      return next;
    });
  };

  const handleRenameTitle = async (newTitle: string) => {
    setTitle(newTitle);
    const { data } = await supabase.auth.getUser().catch(() => ({ data: { user: null } }));
    const userId = data?.user ? data.user.id : 'guest-user';
    if (editorRef.current) {
      const snapshot = getSnapshot(editorRef.current.store);
      projectsRepoRef.current.saveProject({
        id: projectId,
        userId,
        title: newTitle,
        canvasData: snapshot as any,
      });
    }
  };

  // Sentry Trigger & Auto-Save Function
  const handleCanvasActivity = useCallback(async () => {
    if (!editorRef.current || isEvaluatingRef.current) return;

    const editor = editorRef.current;
    isEvaluatingRef.current = true;

    // 1. Generate SVG thumbnail preview snippet if shapes exist
    let thumbnailUrl: string | undefined = undefined;
    const allShapes = editor.getCurrentPageShapes();
    if (allShapes.length > 0) {
      try {
        const svgRes = await editor.getSvgElement(allShapes.slice(0, 20).map((s) => s.id));
        if (svgRes?.svg) {
          const svgString = new XMLSerializer().serializeToString(svgRes.svg);
          thumbnailUrl = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgString)));
        }
      } catch {
        // Ignored
      }
    }

    // 2. Auto-save canvas snapshot locally & to database
    try {
      const snapshot = getSnapshot(editor.store);
      const { data } = await supabase.auth.getUser().catch(() => ({ data: { user: null } }));
      const userId = data?.user ? data.user.id : 'guest-user';

      projectsRepoRef.current.saveProject({
        id: projectId,
        userId,
        title,
        canvasData: snapshot as any,
        thumbnailUrl,
      });
    } catch {
      // Local fallback handled in repository
    }

    if (!isLiveActive) {
      isEvaluatingRef.current = false;
      return;
    }

    setHudStatus('analyzing');

    try {
      // Collect all drawing and text shapes
      const mathShapes = allShapes.filter(
        (s) => s.type === 'text' || s.type === 'geo' || s.type === 'note' || s.type === 'draw'
      );

      if (mathShapes.length === 0) {
        setHudStatus('idle');
        return;
      }

      // Collect valid shape bounds and filter isolated stray outlier dots (< 8px)
      const validShapes: { shape: any; b: { x: number; y: number; w: number; h: number } }[] = [];
      for (const shape of mathShapes) {
        const b = editor.getShapePageBounds(shape) || (editor.getShapeGeometry(shape) as any)?.bounds;
        if (b && (b.w > 0 || b.h > 0)) {
          validShapes.push({
            shape,
            b: { x: b.x, y: b.y, w: b.w || (b as any).width || 0, h: b.h || (b as any).height || 0 },
          });
        }
      }

      if (validShapes.length === 0) {
        setHudStatus('idle');
        return;
      }

      const hasSubstantial = validShapes.some((s) => s.b.w > 12 || s.b.h > 12);
      const filteredShapes = hasSubstantial
        ? validShapes.filter((s) => {
            const isTinyDot = s.b.w < 8 && s.b.h < 8;
            if (!isTinyDot) return true;
            return validShapes.some(
              (other) =>
                (other.b.w >= 12 || other.b.h >= 12) &&
                Math.hypot(s.b.x - other.b.x, s.b.y - other.b.y) < 90
            );
          })
        : validShapes;

      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;

      for (const { b } of filteredShapes) {
        minX = Math.min(minX, b.x);
        minY = Math.min(minY, b.y);
        maxX = Math.max(maxX, b.x + b.w);
        maxY = Math.max(maxY, b.y + b.h);
      }

      const paddingX = 26;
      const paddingY = 22;
      const clusterBbox =
        isFinite(minX) && isFinite(minY) && maxX > minX && maxY > minY
          ? {
              x: minX - paddingX,
              y: minY - paddingY,
              width: maxX - minX + paddingX * 2,
              height: maxY - minY + paddingY * 2,
            }
          : { x: 200, y: 200, width: 180, height: 60 };

      const customApiKey =
        typeof window !== 'undefined'
          ? localStorage.getItem('ai_canvas_openrouter_key') || undefined
          : undefined;

      const drawShapeIds = mathShapes.filter((s) => s.type === 'draw').map((s) => s.id);
      let rawFormula = '';
      let strokeSvgContent: string | undefined = undefined;

      // If freehand drawn strokes exist, export ALL drawn strokes together
      if (drawShapeIds.length > 0) {
        setHudStatus('thinking');
        try {
          const svgResult = await editor.getSvgElement(drawShapeIds);

          if (svgResult?.svg) {
            strokeSvgContent = new XMLSerializer().serializeToString(svgResult.svg);
            const svgBase64 =
              'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(strokeSvgContent)));

            const res = await fetch('/api/recognize-latex', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ imageBase64: svgBase64, customApiKey }),
            });

            const ocrData = await res.json();
            if (ocrData.content) {
              rawFormula = ocrData.latex || ocrData.content;
            }
          }
        } catch {
          // Fallback if offline
        }
      } else {
        const latestShape = mathShapes[mathShapes.length - 1];
        rawFormula = (latestShape.props as { text?: string }).text || '';
      }

      if (!rawFormula.trim()) {
        setHudStatus('idle');
        return;
      }

      const prevStep =
        recentStepsRef.current.length > 0
          ? recentStepsRef.current[recentStepsRef.current.length - 1].latex
          : undefined;

      setHudStatus('thinking');

      // Consult OpenRouter Live Sentry & Mentor with Task Goal Context
      let evalResult: {
        hasError: boolean;
        isQuestion?: boolean;
        shortHint?: string;
        suggestedGoal?: string;
        thoughtfulResponse?: string;
        relevantFormula?: string;
        socraticClue?: string;
        confidence: number;
      };

      try {
        const res = await fetch('/api/sentry', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            previousStep: prevStep,
            currentStep: rawFormula,
            taskGoal,
            cachedMemories,
            customApiKey,
          }),
        });
        const data = await res.json();
        evalResult = {
          hasError: !data.isValid,
          isQuestion: data.isQuestion,
          suggestedGoal: data.suggestedGoal,
          shortHint: data.shortHint || (data.isValid ? 'Krok poprawny' : 'Wskazówka'),
          thoughtfulResponse: data.thoughtfulResponse || '',
          relevantFormula: data.relevantFormula || '',
          socraticClue: data.socraticClue || '',
          confidence: data.confidence || 0.9,
        };

        if (data.suggestedGoal && onSetTaskGoal && !taskGoal) {
          onSetTaskGoal(data.suggestedGoal);
        }

        if (data.detectedCategory && data.detectedCategory !== 'Ogólne') {
          projectsRepoRef.current.updateCategory(projectId, data.detectedCategory);
        }

        // Automatic Smart Board Title Naming from AI detection
        const isGenericTitle =
          title === 'Równania i obliczenia' ||
          title === 'Nowa tablica' ||
          title.startsWith('Bez tytułu') ||
          title.startsWith('Tablica') ||
          title.trim() === '';

        if (data.suggestedTitle && isGenericTitle) {
          handleRenameTitle(data.suggestedTitle);
        } else if (data.suggestedGoal && isGenericTitle) {
          handleRenameTitle(data.suggestedGoal);
        }
      } catch {
        evalResult = {
          hasError: false,
          isQuestion: false,
          shortHint: 'Zarejestrowano krok',
          thoughtfulResponse: '',
          relevantFormula: '',
          socraticClue: '',
          confidence: 0.85,
        };
      }

      const displayFormula = rawFormula.length < 35 ? rawFormula : undefined;
      setRecognizedLatex(displayFormula);

      // Record step in educational state context
      const newStep: StepContext = {
        id: `step-${Date.now()}`,
        timestamp: Date.now(),
        latex: rawFormula,
        textContent: rawFormula,
        bbox: clusterBbox,
        confidence: evalResult.confidence,
      };

      const updatedSteps = [...recentStepsRef.current.slice(-9), newStep];
      recentStepsRef.current = updatedSteps;
      if (onRecentStepsChange) {
        onRecentStepsChange(updatedSteps);
      }

      // Synchronize milestone step into Unified Chat History
      if (typeof window !== 'undefined' && projectId) {
        try {
          const key = `ai_canvas_chat_history_${projectId}`;
          const raw = localStorage.getItem(key);
          const history = raw ? JSON.parse(raw) : [];
          const summary =
            evalResult.thoughtfulResponse ||
            evalResult.shortHint ||
            (evalResult.hasError ? 'Wykryto błąd w obliczeniach' : 'Krok poprawny');

          const rawLines = rawFormula.split('\n').map((l) => l.trim()).filter(Boolean);
          const formattedFormula = rawLines
            .map((line) => {
              const isMath =
                !line.startsWith('[') &&
                !line.toLowerCase().includes('rysunek') &&
                !line.toLowerCase().includes('schemat') &&
                !line.startsWith('\\text{') &&
                /[0-9=+\-*/^\\(){}<>]/.test(line);
              return isMath ? (line.startsWith('$') ? line : `$${line}$`) : `*${line}*`;
            })
            .join('\n');

          const boardEntry = {
            id: `board-step-${Date.now()}`,
            role: 'assistant',
            content: `📐 **Zapisano na tablicy:**\n${formattedFormula}\n\n${summary}`,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          };

          const lastMsg = history[history.length - 1];
          if (!lastMsg || !lastMsg.content.includes(rawFormula)) {
            const updatedHistory = [...history, boardEntry];
            localStorage.setItem(key, JSON.stringify(updatedHistory));
            window.dispatchEvent(
              new CustomEvent('ai_canvas_board_step', { detail: { projectId, step: boardEntry } })
            );
          }
        } catch {
          // Ignored
        }
      }

      // Quiet Learning Mode Logic:
      // In quiet mode (default), AI NEVER pops up an invasive card on canvas when calculations are correct!
      // It only intervenes when there is an error, an explicit question mark (?), or if active mode is enabled.
      const shouldShowCard =
        evalResult.hasError ||
        evalResult.isQuestion ||
        rawFormula.trim().endsWith('?') ||
        interventionMode === 'active';

      if (shouldShowCard && evalResult.thoughtfulResponse && evalResult.thoughtfulResponse.trim().length > 0) {
        setHudStatus(evalResult.hasError ? 'hint' : 'idle');
        setCurrentHint(evalResult.shortHint);

        const newMarker: CanvasMarker = {
          id: `marker-${Date.now()}`,
          x: clusterBbox.x,
          y: clusterBbox.y,
          bbox: clusterBbox,
          strokeSvg: strokeSvgContent,
          formula: displayFormula,
          type: evalResult.isQuestion ? 'answer' : evalResult.hasError ? 'hint' : 'answer',
          isQuestion: evalResult.isQuestion,
          label: evalResult.isQuestion ? 'Odpowiedź Mentora AI' : 'Wskazówka AI',
          errorTitle: evalResult.isQuestion ? 'Odpowiedź Mentora AI' : 'Wskazówka do zadania',
          tooltipText: evalResult.shortHint || 'Wskazówka Mentora',
          thoughtfulResponse: evalResult.thoughtfulResponse,
          relevantFormula: evalResult.relevantFormula,
          socraticClue: evalResult.socraticClue,
          createdAt: Date.now(),
        };
        setMarkers([newMarker]);
      } else if (evalResult.hasError) {
        setHudStatus('hint');
        setCurrentHint(evalResult.shortHint);
      } else {
        // Peaceful mode: Krok jest poprawny!
        setHudStatus('ok');
        setCurrentHint(undefined);
        setMarkers([]);
      }
    } catch {
      setHudStatus('idle');
    } finally {
      setTimeout(() => {
        isEvaluatingRef.current = false;
      }, 400);
    }
  }, [isLiveActive, cachedMemories, projectId, title, taskGoal, onSetTaskGoal, supabase.auth, onRecentStepsChange, interventionMode]);

  // Debounced trigger with Smart Immediate Triggering
  const {
    trigger: debouncedTrigger,
    triggerImmediate: debouncedTriggerImmediate,
    triggerNow: debouncedTriggerNow,
  } = useStrokeDebounce(handleCanvasActivity, 1400);

  const handleMount = useCallback(
    (editor: Editor) => {
      editorRef.current = editor;
      setEditorInstance(editor);

      // Subscribe to user shape changes with smart intent detection
      editor.store.listen((entry) => {
        if (entry.source === 'user' && !isEvaluatingRef.current) {
          setHudStatus('typing');

          // Check if latest text shape ends with '=' or '?' for instant 350ms trigger
          const allShapes = editor.getCurrentPageShapes();
          const latest = allShapes[allShapes.length - 1];
          const text = latest?.type === 'text' ? (latest.props as any)?.text || '' : '';

          if (text.trim().endsWith('=') || text.trim().endsWith('?')) {
            debouncedTriggerImmediate(350);
          } else {
            debouncedTrigger();
          }
        }
      });
    },
    [debouncedTrigger, debouncedTriggerImmediate]
  );

  // Keyboard shortcut (Space) for on-demand instant verification
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (
        e.code === 'Space' &&
        target.tagName !== 'INPUT' &&
        target.tagName !== 'TEXTAREA' &&
        !target.isContentEditable
      ) {
        e.preventDefault();
        debouncedTriggerNow();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [debouncedTriggerNow]);

  const handleDismissMarker = (id: string) => {
    setMarkers((prev) => prev.filter((m) => m.id !== id));
  };

  const handleMarkerClick = (marker: CanvasMarker) => {
    if (onOpenChatWithContext) {
      onOpenChatWithContext({
        hint: marker.thoughtfulResponse || marker.tooltipText,
        lastLatex: marker.formula,
      });
    }
  };

  return (
    <div className="flex flex-col w-full h-screen bg-white relative overflow-hidden">
      {/* Top Bar with Task Goal Pill & Live AI */}
      <CanvasTopBar
        title={title}
        onRenameTitle={handleRenameTitle}
        taskGoal={taskGoal}
        onSetTaskGoal={onSetTaskGoal}
        isLiveActive={isLiveActive}
        onToggleLive={handleToggleLive}
        isChatOpen={isChatOpen}
        onToggleChat={onToggleChat}
      />

      {/* Main Workspace with tldraw & Live overlays */}
      <div className="flex-1 relative w-full h-full">
        <Tldraw
          persistenceKey={`ai_canvas_board_${projectId}`}
          onMount={handleMount}
        />

        {/* Live HUD as a Dynamic Island at top-center of the canvas with Mode Switcher */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20">
          <LiveHUD
            status={hudStatus}
            hintText={currentHint}
            recognizedLatex={recognizedLatex}
            isLiveActive={isLiveActive}
            interventionMode={interventionMode}
            onToggleInterventionMode={handleToggleInterventionMode}
            onOpenChat={() => {
              if (onOpenChatWithContext) {
                onOpenChatWithContext({ hint: currentHint, lastLatex: recognizedLatex });
              }
            }}
          />
        </div>

        {/* On-canvas Marker Badges with Glowing Bounding Box & Rich Socratic Speech Callouts */}
        <CanvasBadgeOverlay
          markers={markers}
          editor={editorInstance}
          onDismissMarker={handleDismissMarker}
          onMarkerClick={handleMarkerClick}
        />
      </div>
    </div>
  );
};
