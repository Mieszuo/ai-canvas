'use client';

import React from 'react';
import { AlertCircle, Lightbulb, X } from 'lucide-react';
import type { CanvasMarker } from '../../lib/types/canvas';

export interface CanvasBadgeOverlayProps {
  markers: CanvasMarker[];
  onDismissMarker: (id: string) => void;
  onMarkerClick: (marker: CanvasMarker) => void;
}

export const CanvasBadgeOverlay: React.FC<CanvasBadgeOverlayProps> = ({
  markers,
  onDismissMarker,
  onMarkerClick,
}) => {
  if (markers.length === 0) return null;

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-20">
      {markers.map((marker) => (
        <div
          key={marker.id}
          style={{ left: `${marker.x}px`, top: `${marker.y}px` }}
          className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-auto flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-500 text-amber-950 text-xs font-semibold shadow-xl border border-amber-300 animate-in fade-in zoom-in-75 duration-200"
        >
          <Lightbulb className="w-3.5 h-3.5 text-amber-900" />
          <button
            onClick={() => onMarkerClick(marker)}
            className="hover:underline text-left truncate max-w-[200px]"
            title={marker.tooltipText}
          >
            {marker.label || 'Wskazówka AI'}
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDismissMarker(marker.id);
            }}
            className="p-0.5 hover:bg-amber-600/40 rounded-full ml-1"
            title="Zamknij"
          >
            <X className="w-3 h-3 text-amber-900" />
          </button>
        </div>
      ))}
    </div>
  );
};
