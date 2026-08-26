'use client';

import React from 'react';
import { Sparkles, CheckCircle2, AlertCircle, Loader2, Brain, Edit3, ShieldAlert, MessageCircle } from 'lucide-react';
import { KatexRenderer } from '../chat/KatexRenderer';

export type HUDStatus = 'idle' | 'typing' | 'analyzing' | 'thinking' | 'hint' | 'ok' | 'disabled';

export interface LiveHUDProps {
  status: HUDStatus;
  hintText?: string;
  recognizedLatex?: string;
  isLiveActive: boolean;
  interventionMode?: 'quiet' | 'active';
  onToggleInterventionMode?: () => void;
  onOpenChat?: () => void;
}

export const LiveHUD: React.FC<LiveHUDProps> = ({
  status,
  hintText,
  recognizedLatex,
  isLiveActive,
  interventionMode = 'quiet',
  onToggleInterventionMode,
  onOpenChat,
}) => {
  if (!isLiveActive) {
    return (
      <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900/80 backdrop-blur text-xs text-slate-400 shadow-md border border-slate-800">
        <span className="w-2 h-2 rounded-full bg-slate-500" />
        <span>Live Sentry: Wyłączone</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      {/* Main Dynamic Status Island */}
      <div
        onClick={hintText ? onOpenChat : undefined}
        className={`flex items-center gap-2.5 px-4 py-2 rounded-full backdrop-blur transition-all duration-300 shadow-2xl select-none animate-in fade-in zoom-in-95 ${
          hintText
            ? 'bg-amber-500 text-amber-950 cursor-pointer hover:scale-105 active:scale-95 border-2 border-amber-300 ring-4 ring-amber-400/20'
            : status === 'typing'
            ? 'bg-indigo-600/95 text-white border border-indigo-400/30'
            : status === 'analyzing'
            ? 'bg-blue-600/95 text-white border border-blue-400/30 ring-4 ring-blue-500/15'
            : status === 'thinking'
            ? 'bg-purple-600/95 text-white border border-purple-400/30'
            : status === 'ok'
            ? 'bg-slate-900/95 text-white border border-emerald-500/50 ring-4 ring-emerald-500/10'
            : 'bg-slate-900/90 text-white border border-slate-700/60'
        }`}
      >
        {/* Icon */}
        {status === 'typing' ? (
          <Edit3 className="w-3.5 h-3.5 text-indigo-200 animate-pulse" />
        ) : status === 'analyzing' ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-200" />
        ) : status === 'thinking' ? (
          <Brain className="w-3.5 h-3.5 text-purple-200 animate-pulse" />
        ) : hintText ? (
          <AlertCircle className="w-4 h-4 text-amber-950 animate-bounce" />
        ) : status === 'ok' ? (
          <CheckCircle2 className="w-4 h-4 text-emerald-400 animate-in zoom-in" />
        ) : (
          <Sparkles className="w-3.5 h-3.5 text-blue-400" />
        )}

        {/* Dynamic Status Text */}
        <div className="flex items-center gap-1.5 text-xs font-medium truncate max-w-sm">
          {hintText ? (
            <span className="font-bold">Wskazówka: {hintText}</span>
          ) : status === 'typing' ? (
            <span className="animate-pulse">AI: Widzę nowe pismo...</span>
          ) : status === 'analyzing' ? (
            <span>AI: Analizuję logikę kroku...</span>
          ) : status === 'thinking' ? (
            <span className="animate-pulse">AI: Konsultuję z mentorem...</span>
          ) : status === 'ok' ? (
            <div className="flex items-center gap-1.5">
              <span className="text-emerald-400 font-bold">Krok poprawny:</span>
              {recognizedLatex ? (
                <span className="text-white font-mono">
                  <KatexRenderer content={`$${recognizedLatex}$`} />
                </span>
              ) : null}
            </div>
          ) : (
            <div className="flex items-center gap-1.5">
              <span className="text-slate-300">AI: Oczekuję na Twój zapis...</span>
              {recognizedLatex ? (
                <span className="text-blue-300 text-[11px]">
                  (<KatexRenderer content={`$${recognizedLatex}$`} />)
                </span>
              ) : null}
            </div>
          )}
        </div>

        {hintText && (
          <span className="text-[10px] font-bold underline opacity-90 pl-1 bg-amber-600/30 px-2 py-0.5 rounded-full">
            Rozwiń czat →
          </span>
        )}
      </div>

      {/* Mode Switcher Pill (Spokój podczas liczenia vs Aktywny) */}
      {onToggleInterventionMode && (
        <button
          onClick={onToggleInterventionMode}
          className="flex items-center gap-1.5 px-3 py-2 rounded-full bg-slate-900/90 hover:bg-slate-800 text-xs font-medium text-slate-300 border border-slate-700/60 transition shadow-lg cursor-pointer"
          title={
            interventionMode === 'quiet'
              ? 'Tryb: Tylko błędy i pytania (Brak zbędnych dymków przy poprawnych krokach)'
              : 'Tryb: Pełny Mentor (Komentuje każdy krok)'
          }
        >
          {interventionMode === 'quiet' ? (
            <>
              <ShieldAlert className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden sm:inline text-[11px]">Tylko błędy</span>
            </>
          ) : (
            <>
              <MessageCircle className="w-3.5 h-3.5 text-blue-400" />
              <span className="hidden sm:inline text-[11px]">Pełny mentor</span>
            </>
          )}
        </button>
      )}
    </div>
  );
};
