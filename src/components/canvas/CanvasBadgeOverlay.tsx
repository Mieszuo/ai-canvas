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

  // Measure container viewport offset to anchor overlay elements pixel-perfectly to canvas strokes
  const containerRect = containerRef.current?.getBoundingClientRect();
  const containerLeft = containerRect ? containerRect.left : 0;
  const containerTop = containerRect ? containerRect.top : 0;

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
            {/* 1. Literal Stroke Outline Glow (podświetlenie samych narysowanych kresek) */}
            {marker.strokeSvg && (
              <div
                style={{
                  left: `${screenX}px`,
                  top: `${screenY}px`,
                  width: `${bboxWidth}px`,
                  height: `${bboxHeight}px`,
                }}
                className={`absolute pointer-events-none transition-all duration-300 ${
                  isAnswer
                    ? 'drop-shadow-[0_0_12px_rgba(59,130,246,0.7)]'
                    : 'drop-shadow-[0_0_12px_rgba(245,158,11,0.8)]'
                }`}
                dangerouslySetInnerHTML={{ __html: marker.strokeSvg }}
              />
            )}

            {/* 2. Sleek Pixel-Perfect Bounding Frame around calculation */}
            {marker.bbox && (
              <div
                style={{
                  left: `${screenX}px`,
                  top: `${screenY}px`,
                  width: `${Math.max(bboxWidth, 90)}px`,
                  height: `${Math.max(bboxHeight, 40)}px`,
                }}
                className={`absolute pointer-events-auto rounded-2xl border-2 transition-all ${
                  isAnswer
                    ? 'border-blue-500/80 bg-blue-500/5 ring-4 ring-blue-400/15'
                    : 'border-amber-500/80 bg-amber-500/10 ring-4 ring-amber-400/20 animate-pulse'
                }`}
              />
            )}

            {/* 3. Rich On-Canvas Speech Card / Mentor Note pinned to bottom of formula */}
            <div
              style={{
                left: `${screenX + bboxWidth / 2}px`,
                top: `${screenY + bboxHeight + 14}px`,
              }}
              className="absolute -translate-x-1/2 pointer-events-auto max-w-sm w-88 md:w-96 bg-slate-900/95 backdrop-blur text-white rounded-xl p-4 shadow-2xl border border-slate-700/80 animate-in fade-in zoom-in-95 duration-200"
            >
              {/* Arrow pointing up to the highlighted formula */}
              <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-slate-900 rotate-45 border-t border-l border-slate-700/80" />

              {/* Card Header */}
              <div className="flex items-center justify-between gap-2 mb-2 relative z-10">
                <div className="flex items-center gap-2">
                  <div
                    className={`p-1.5 rounded-lg ${
                      isAnswer ? 'bg-blue-600 text-white' : 'bg-amber-500 text-amber-950'
                    }`}
                  >
                    {isAnswer ? <Bot className="w-3.5 h-3.5" /> : <Lightbulb className="w-3.5 h-3.5" />}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-100">
                      {marker.errorTitle || (isAnswer ? 'Odpowiedź Mentora AI' : 'Wskazówka AI')}
                    </h4>
                    <span className="text-[10px] text-slate-400 flex items-center gap-1">
                      <Sparkles className="w-2.5 h-2.5 text-blue-400" />
                      Wyjaśnienie toku myślenia
                    </span>
                  </div>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDismissMarker(marker.id);
                  }}
                  className="p-1 text-slate-400 hover:text-white rounded-md hover:bg-slate-800 transition cursor-pointer"
                  title="Zamknij dymek"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Thoughtful response text with KaTeX */}
              <div className="text-xs text-slate-200 leading-relaxed space-y-2 relative z-10 py-1 max-h-48 overflow-y-auto">
                <KatexRenderer
                  content={marker.thoughtfulResponse || marker.tooltipText}
                  className="text-slate-200"
                />
              </div>

              {/* Interactive Socratic Action Chips */}
              <div className="mt-2.5 pt-2 border-t border-slate-800/80 flex flex-wrap gap-1.5 relative z-10">
                {marker.socraticClue && (
                  <button
                    onClick={() => toggleChip(marker.id, 'clue')}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-semibold transition cursor-pointer ${
                      currentChip === 'clue'
                        ? 'bg-amber-500 text-amber-950 shadow-sm'
                        : 'bg-slate-800 text-amber-300 hover:bg-slate-700'
                    }`}
                  >
                    <Lightbulb className="w-3 h-3" />
                    <span>Podpowiedź</span>
                    {currentChip === 'clue' ? <ChevronUp className="w-2.5 h-2.5" /> : <ChevronDown className="w-2.5 h-2.5" />}
                  </button>
                )}

                {marker.relevantFormula && (
                  <button
                    onClick={() => toggleChip(marker.id, 'formula')}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-semibold transition cursor-pointer ${
                      currentChip === 'formula'
                        ? 'bg-purple-600 text-white shadow-sm'
                        : 'bg-slate-800 text-purple-300 hover:bg-slate-700'
                    }`}
                  >
                    <BookOpen className="w-3 h-3" />
                    <span>Pokaż wzór</span>
                    {currentChip === 'formula' ? <ChevronUp className="w-2.5 h-2.5" /> : <ChevronDown className="w-2.5 h-2.5" />}
                  </button>
                )}
              </div>

              {/* Expanded Chip Content */}
              {currentChip === 'clue' && marker.socraticClue && (
                <div className="mt-2 p-2.5 bg-amber-500/10 border border-amber-500/30 rounded-lg text-[11px] text-amber-200 leading-relaxed animate-in fade-in duration-150">
                  <span className="font-bold block mb-0.5">💡 Wskazówka naprowadzająca:</span>
                  <KatexRenderer content={marker.socraticClue} className="text-amber-100" />
                </div>
              )}

              {currentChip === 'formula' && marker.relevantFormula && (
                <div className="mt-2 p-2.5 bg-purple-500/10 border border-purple-500/30 rounded-lg text-[11px] text-purple-200 leading-relaxed animate-in fade-in duration-150">
                  <span className="font-bold block mb-0.5">📐 Wzór / Teoria:</span>
                  <KatexRenderer content={marker.relevantFormula} className="text-purple-100 font-mono" />
                </div>
              )}

              {/* Card Bottom Footer Action Buttons */}
              <div className="mt-3 pt-2.5 border-t border-slate-800 flex items-center justify-between gap-2 relative z-10">
                <button
                  onClick={() => handleCreateStickyNote(marker)}
                  className="flex items-center gap-1 px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-[11px] rounded-lg transition cursor-pointer"
                  title="Zapisz jako notatkę na tablicy"
                >
                  <StickyNote className="w-3 h-3 text-amber-400" />
                  <span>Wstaw notatkę</span>
                </button>

                <button
                  onClick={() => onMarkerClick(marker)}
                  className="flex items-center gap-1.5 px-3 py-1 bg-blue-600 hover:bg-blue-500 active:scale-95 text-white font-bold text-[11px] rounded-lg transition shadow-sm cursor-pointer"
                >
                  <MessageSquare className="w-3 h-3" />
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
