'use client';

import React, { useEffect, useState } from 'react';
import type { Editor } from '@tldraw/tldraw';
import { Lightbulb, MessageSquare, X, AlertTriangle } from 'lucide-react';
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
  const [, setTick] = useState(0);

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

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-20 select-none">
      {markers.map((marker) => {
        // Convert page coordinates to screen coordinates
        const screenPos = editor.pageToScreen({ x: marker.x, y: marker.y });
        const bboxWidth = (marker.bbox?.width || 120) * zoom;
        const bboxHeight = (marker.bbox?.height || 40) * zoom;

        return (
          <React.Fragment key={marker.id}>
            {/* 1. Glowing Highlighting Bounding Box around the calculation */}
            {marker.bbox && (
              <div
                style={{
                  left: `${screenPos.x}px`,
                  top: `${screenPos.y}px`,
                  width: `${Math.max(bboxWidth, 80)}px`,
                  height: `${Math.max(bboxHeight, 35)}px`,
                }}
                className="absolute pointer-events-auto rounded-xl border-2 border-amber-500 bg-amber-500/15 shadow-lg ring-4 ring-amber-400/25 animate-pulse transition-all"
              />
            )}

            {/* 2. Connected Speech Callout Bubble pointing directly to the calculation */}
            <div
              style={{
                left: `${screenPos.x + bboxWidth / 2}px`,
                top: `${screenPos.y + bboxHeight + 12}px`,
              }}
              className="absolute -translate-x-1/2 pointer-events-auto max-w-xs w-72 bg-slate-900/95 backdrop-blur text-white rounded-2xl p-3.5 shadow-2xl border border-amber-500/40 animate-in fade-in zoom-in-95 duration-200"
            >
              {/* Arrow pointing up to the highlighted formula */}
              <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-slate-900 rotate-45 border-t border-l border-amber-500/40" />

              {/* Callout Header */}
              <div className="flex items-center justify-between gap-2 mb-1.5 relative z-10">
                <div className="flex items-center gap-1.5 text-amber-400 font-bold text-xs">
                  <Lightbulb className="w-4 h-4 shrink-0 text-amber-400" />
                  <span>{marker.errorTitle || marker.label || 'Wskazówka AI'}</span>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDismissMarker(marker.id);
                  }}
                  className="p-1 text-slate-400 hover:text-white rounded-full hover:bg-slate-800 transition cursor-pointer"
                  title="Zamknij dymek"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Formula & Hint Body */}
              <div className="text-xs text-slate-200 leading-relaxed space-y-1 relative z-10">
                <p className="text-slate-300 font-medium">
                  {marker.tooltipText}
                </p>
                {marker.formula && (
                  <div className="p-1.5 bg-slate-800/80 rounded-lg text-emerald-300 font-mono text-[11px] text-center border border-slate-700">
                    <KatexRenderer content={`$${marker.formula}$`} />
                  </div>
                )}
              </div>

              {/* Action Button: Discuss with Tutor */}
              <div className="mt-2.5 pt-2 border-t border-slate-800 flex justify-end relative z-10">
                <button
                  onClick={() => onMarkerClick(marker)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-500 hover:bg-amber-400 active:scale-95 text-slate-950 font-bold text-[11px] rounded-xl transition shadow-md cursor-pointer"
                >
                  <MessageSquare className="w-3 h-3" />
                  <span>Omów z Mentorem AI →</span>
                </button>
              </div>
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
};
