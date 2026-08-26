'use client';

import React, { useEffect, useState, useRef } from 'react';
import type { Editor } from '@tldraw/tldraw';
import { Bot, Lightbulb, MessageSquare, StickyNote, X, Sparkles, BookOpen, ChevronDown, ChevronUp } from 'lucide-react';
import { KatexRenderer } from '../chat/KatexRenderer';
import type { CanvasMarker } from '../../lib/types/canvas';

export interface CanvasBadgeOverlayProps {
  markers: CanvasMarker[];
  editor: Editor | null;
  onDismissMarker: (id: string) => void;
  onMarkerClick: (marker: CanvasMarker) => void;
}

export const CanvasBadgeOverlay: React.FC<CanvasBadgeOverlayProps> = ({
  markers,
  editor,
  onDismissMarker,
  onMarkerClick,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [, setTick] = useState(0);
  const [activeChip, setActiveChip] = useState<{ [markerId: string]: 'clue' | 'formula' | null }>({});

  // Subscribe to editor camera and transform updates to re-render overlay in sync with canvas pan/zoom
  useEffect(() => {
    if (!editor) return;

    const unlisten = editor.store.listen(() => {
      setTick((t) => t + 1);
    });

    return () => unlisten();
  }, [editor]);

  if (markers.length === 0 || !editor) return null;

  const zoom = editor.getZoomLevel();

  // Measure container viewport offset directly from the active editor instance to guarantee 1st-frame precision
  const editorContainer = typeof window !== 'undefined' ? editor.getContainer() : null;
  const editorRect = editorContainer?.getBoundingClientRect();
  const containerRect = containerRef.current?.getBoundingClientRect();

  const containerLeft = editorRect ? editorRect.left : containerRect ? containerRect.left : 0;
  const containerTop = editorRect ? editorRect.top : containerRect ? containerRect.top : 56;

  const handleCreateStickyNote = (marker: CanvasMarker) => {
    if (!editor) return;
    try {
      const noteText = marker.thoughtfulResponse || marker.tooltipText;
      const noteX = (marker.bbox ? marker.bbox.x : marker.x) + (marker.bbox?.width || 100) + 30;
      const noteY = marker.bbox ? marker.bbox.y : marker.y;

      editor.createShape({
        type: 'text',
        x: noteX,
        y: noteY,
        props: {
          text: `🤖 Mentor AI:\n${noteText}`,
        },
      } as any);

      onDismissMarker(marker.id);
    } catch {
      // Ignored
    }
  };

  const toggleChip = (markerId: string, chip: 'clue' | 'formula') => {
    setActiveChip((prev) => ({
      ...prev,
      [markerId]: prev[markerId] === chip ? null : chip,
    }));
  };

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 pointer-events-none overflow-hidden z-20 select-none"
    >
      {markers.map((marker) => {
        // Convert page coordinates to screen coordinates and subtract container offset
        const targetX = marker.bbox ? marker.bbox.x : marker.x;
        const targetY = marker.bbox ? marker.bbox.y : marker.y;
        const rawScreenPos = editor.pageToScreen({ x: targetX, y: targetY });

        const screenX = rawScreenPos.x - containerLeft;
        const screenY = rawScreenPos.y - containerTop;

        const bboxWidth = (marker.bbox?.width || 140) * zoom;
        const bboxHeight = (marker.bbox?.height || 50) * zoom;

        const isAnswer = marker.type === 'answer' || marker.isQuestion;
        const currentChip = activeChip[marker.id];

        return (
          <React.Fragment key={marker.id}>
            {/* 1. Sleek Pixel-Perfect Bounding Frame overlaid directly on canvas */}
            {marker.bbox && (
              <div
                style={{
                  left: `${screenX}px`,
                  top: `${screenY}px`,
                  width: `${Math.max(bboxWidth, 90)}px`,
                  height: `${Math.max(bboxHeight, 40)}px`,
                }}
                className={`absolute pointer-events-none rounded-2xl border-2 transition-all duration-300 ${
                  isAnswer
                    ? 'border-blue-500 bg-blue-50/20 ring-4 ring-blue-400/20 animate-beam-glow shadow-md'
                    : 'border-amber-500 bg-amber-50/25 ring-4 ring-amber-400/25 animate-pulse shadow-md'
                }`}
              >
                {/* Corner indicator dot */}
                <span className={`absolute top-2 right-2 w-1.5 h-1.5 rounded-full ${isAnswer ? 'bg-blue-500' : 'bg-amber-500'}`} />
              </div>
            )}

            {/* 2. Light Glassmorphism Speech Card pinned to bottom of formula */}
            <div
              style={{
                left: `${screenX + bboxWidth / 2}px`,
                top: `${screenY + bboxHeight + 14}px`,
              }}
              className="absolute -translate-x-1/2 pointer-events-auto max-w-sm w-88 md:w-96 bg-white/95 backdrop-blur-2xl text-slate-800 rounded-2xl p-4 shadow-[0_20px_60px_rgba(0,0,0,0.12)] border border-slate-200/90 ring-1 ring-slate-900/5 animate-in fade-in zoom-in-95 duration-200"
            >
              {/* Arrow pointing up to the highlighted formula */}
              <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-white rotate-45 border-t border-l border-slate-200/90" />

              {/* Card Header */}
              <div className="flex items-center justify-between gap-2 mb-2 relative z-10">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-7 h-7 rounded-xl flex items-center justify-center shadow-xs ${
                      isAnswer ? 'bg-blue-600 text-white' : 'bg-amber-500 text-white'
                    }`}
                  >
                    {isAnswer ? <Bot className="w-4 h-4" /> : <Lightbulb className="w-4 h-4" />}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">
                      {marker.errorTitle || (isAnswer ? 'Odpowiedź Mentora AI' : 'Wskazówka AI')}
                    </h4>
                    <span className="text-[10px] text-blue-600 font-medium flex items-center gap-1">
                      <Sparkles className="w-2.5 h-2.5 text-blue-500" />
                      Wyjaśnienie toku myślenia
                    </span>
                  </div>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDismissMarker(marker.id);
                  }}
                  className="p-1 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition cursor-pointer"
                  title="Zamknij dymek"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Thoughtful response text with KaTeX */}
              <div className="text-xs text-slate-700 leading-relaxed space-y-2 relative z-10 py-1 max-h-48 overflow-y-auto font-medium">
                <KatexRenderer
                  content={marker.thoughtfulResponse || marker.tooltipText}
                  className="text-slate-800"
                />
              </div>

              {/* Interactive Socratic Action Chips */}
              <div className="mt-2.5 pt-2 border-t border-slate-100 flex flex-wrap gap-1.5 relative z-10">
                {marker.socraticClue && (
                  <button
                    onClick={() => toggleChip(marker.id, 'clue')}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-semibold transition cursor-pointer ${
                      currentChip === 'clue'
                        ? 'bg-amber-100 text-amber-900 border border-amber-200'
                        : 'bg-amber-50/80 text-amber-800 hover:bg-amber-100 border border-amber-200/80'
                    }`}
                  >
                    <Lightbulb className="w-3 h-3 text-amber-600" />
                    <span>Podpowiedź</span>
                    {currentChip === 'clue' ? <ChevronUp className="w-2.5 h-2.5" /> : <ChevronDown className="w-2.5 h-2.5" />}
                  </button>
                )}

                {marker.relevantFormula && (
                  <button
                    onClick={() => toggleChip(marker.id, 'formula')}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-semibold transition cursor-pointer ${
                      currentChip === 'formula'
                        ? 'bg-purple-100 text-purple-900 border border-purple-200'
                        : 'bg-purple-50/80 text-purple-800 hover:bg-purple-100 border border-purple-200/80'
                    }`}
                  >
                    <BookOpen className="w-3 h-3 text-purple-600" />
                    <span>Pokaż wzór</span>
                    {currentChip === 'formula' ? <ChevronUp className="w-2.5 h-2.5" /> : <ChevronDown className="w-2.5 h-2.5" />}
                  </button>
                )}
              </div>

              {/* Expanded Chip Content */}
              {currentChip === 'clue' && marker.socraticClue && (
                <div className="mt-2 p-2.5 bg-amber-50/90 border border-amber-200 rounded-xl text-[11px] text-amber-950 leading-relaxed animate-in fade-in duration-150 shadow-2xs">
                  <span className="font-bold block mb-0.5 text-amber-900 flex items-center gap-1">
                    <Lightbulb className="w-3 h-3 text-amber-600" />
                    Wskazówka naprowadzająca:
                  </span>
                  <KatexRenderer content={marker.socraticClue} className="text-amber-950" />
                </div>
              )}

              {currentChip === 'formula' && marker.relevantFormula && (
                <div className="mt-2 p-2.5 bg-purple-50/90 border border-purple-200 rounded-xl text-[11px] text-purple-950 leading-relaxed animate-in fade-in duration-150 shadow-2xs">
                  <span className="font-bold block mb-0.5 text-purple-900 flex items-center gap-1">
                    <BookOpen className="w-3 h-3 text-purple-600" />
                    Wzór / Teoria:
                  </span>
                  <KatexRenderer content={marker.relevantFormula} className="text-purple-950 font-mono" />
                </div>
              )}

              {/* Card Bottom Footer Action Buttons */}
              <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2 relative z-10">
                <button
                  onClick={() => handleCreateStickyNote(marker)}
                  className="flex items-center gap-1 px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200/80 text-slate-700 text-[11px] font-semibold rounded-lg transition-all duration-150 cursor-pointer"
                  title="Zapisz jako notatkę na tablicy"
                >
                  <StickyNote className="w-3.5 h-3.5 text-amber-600" />
                  <span>Wstaw notatkę</span>
                </button>

                <button
                  onClick={() => onMarkerClick(marker)}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white font-bold text-[11px] rounded-lg transition-all duration-150 shadow-md shadow-blue-500/25 cursor-pointer"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Zapytaj na czacie →</span>
                </button>
              </div>
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
};
