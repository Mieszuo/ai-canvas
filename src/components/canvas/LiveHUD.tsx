'use client';

import React from 'react';
import { Sparkles, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

export type HUDStatus = 'idle' | 'analyzing' | 'hint' | 'ok' | 'disabled';

export interface LiveHUDProps {
  status: HUDStatus;
  hintText?: string;
  isLiveActive: boolean;
  onOpenChat?: () => void;
}

export const LiveHUD: React.FC<LiveHUDProps> = ({
  status,
  hintText,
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
      className={`flex items-center gap-2 px-4 py-2 rounded-full backdrop-blur transition-all duration-200 shadow-lg select-none ${
        hintText
          ? 'bg-amber-500/90 text-amber-950 cursor-pointer hover:scale-105 active:scale-95'
          : status === 'analyzing'
          ? 'bg-blue-600/90 text-white'
          : 'bg-slate-900/85 text-white'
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

      <span className="text-xs font-medium truncate max-w-xs">
        {hintText
          ? `Wskazówka: ${hintText}`
          : status === 'analyzing'
          ? 'AI: Analizuję krok...'
          : status === 'ok'
          ? 'AI: Krok poprawny'
          : 'AI: Czuwam w czasie rzeczywistym'}
      </span>

      {hintText && (
        <span className="text-[10px] font-bold underline opacity-80 pl-1">
          Rozwiń czat →
        </span>
      )}
    </div>
  );
};
