'use client';

import React from 'react';
import { Sparkles, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { KatexRenderer } from '../chat/KatexRenderer';

export type HUDStatus = 'idle' | 'analyzing' | 'hint' | 'ok' | 'disabled';

export interface LiveHUDProps {
  status: HUDStatus;
  hintText?: string;
  recognizedLatex?: string;
  isLiveActive: boolean;
  onOpenChat?: () => void;
}

export const LiveHUD: React.FC<LiveHUDProps> = ({
  status,
  hintText,
  recognizedLatex,
  isLiveActive,
  onOpenChat,
}) => {
  if (!isLiveActive) {
    return (
      <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900/80 backdrop-blur text-xs text-slate-300 shadow-md">
        <span className="w-2 h-2 rounded-full bg-slate-500" />
        <span>Tryb Live AI wyłączony</span>
      </div>
    );
  }

  return (
    <div
      onClick={hintText ? onOpenChat : undefined}
      className={`flex items-center gap-2.5 px-4 py-2 rounded-full backdrop-blur transition-all duration-200 shadow-xl select-none ${
        hintText
          ? 'bg-amber-500/95 text-amber-950 cursor-pointer hover:scale-105 active:scale-95 border border-amber-300'
          : status === 'analyzing'
          ? 'bg-blue-600/90 text-white'
          : 'bg-slate-900/90 text-white border border-slate-700/60'
      }`}
    >
      {status === 'analyzing' ? (
        <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-200" />
      ) : hintText ? (
        <AlertCircle className="w-3.5 h-3.5 text-amber-950 animate-bounce" />
      ) : status === 'ok' ? (
        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
      ) : (
        <Sparkles className="w-3.5 h-3.5 text-blue-400" />
      )}

      <div className="flex items-center gap-1.5 text-xs font-medium truncate max-w-sm">
        {hintText ? (
          <span>Wskazówka: {hintText}</span>
        ) : status === 'analyzing' ? (
          <span>AI: Rozpoznaję formułę LaTeX...</span>
        ) : status === 'ok' ? (
          <div className="flex items-center gap-1">
            <span>Krok OK:</span>
            {recognizedLatex ? (
              <span className="font-bold text-emerald-300">
                <KatexRenderer content={`$${recognizedLatex}$`} />
              </span>
            ) : null}
          </div>
        ) : (
          <div className="flex items-center gap-1">
            <span>AI: Czuwam</span>
            {recognizedLatex ? (
              <span className="text-blue-300 text-[11px]">
                (<KatexRenderer content={`$${recognizedLatex}$`} />)
              </span>
            ) : null}
          </div>
        )}
      </div>

      {hintText && (
        <span className="text-[10px] font-bold underline opacity-85 pl-1">
          Rozwiń czat →
        </span>
      )}
    </div>
  );
};
