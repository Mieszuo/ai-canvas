'use client';

import React from 'react';
import {
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Brain,
  Edit3,
  ShieldAlert,
  MessageCircle,
} from 'lucide-react';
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
      <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 backdrop-blur-md text-xs text-slate-500 shadow-md border border-slate-200/80 select-none">
        <span className="w-2 h-2 rounded-full bg-slate-300" />
        <span>Live AI: Wyłączone</span>
      </div>
    );
  }

  const isWarningOrHint = Boolean(hintText || status === 'hint');
  const isBusy = status === 'typing' || status === 'analyzing' || status === 'thinking';

  return (
    <div
      className={`flex items-center gap-1.5 p-1 rounded-full bg-white/90 backdrop-blur-xl border border-slate-200/90 shadow-[0_8px_30px_rgba(0,0,0,0.08)] select-none transition-all duration-300 ${
        isWarningOrHint
          ? 'ring-2 ring-amber-400/40 border-amber-300 shadow-[0_0_20px_rgba(245,158,11,0.2)]'
          : isBusy
          ? 'animate-beam-pulse-border'
          : 'hover:border-slate-300'
      }`}
    >
      {/* 1. Main Status Capsule */}
      <div
        onClick={isWarningOrHint ? onOpenChat : undefined}
        className={`relative flex items-center gap-2 px-3.5 py-1.5 rounded-full transition-all duration-200 ${
          isWarningOrHint
            ? 'bg-amber-50 text-amber-900 border border-amber-200/90 cursor-pointer hover:bg-amber-100/90 active:scale-98'
            : isBusy
            ? 'bg-blue-50/80 text-blue-900 border border-blue-100'
            : status === 'ok'
            ? 'bg-emerald-50/80 text-emerald-900 border border-emerald-100'
            : 'bg-slate-50/90 text-slate-800 border border-slate-100'
        }`}
      >
        {/* Crisp Modern Icon */}
        <div className="flex items-center justify-center shrink-0">
          {status === 'typing' ? (
            <Edit3 className="w-3.5 h-3.5 text-indigo-600 animate-pulse" />
          ) : status === 'analyzing' ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-600" />
          ) : status === 'thinking' ? (
            <Brain className="w-3.5 h-3.5 text-purple-600 animate-pulse" />
          ) : isWarningOrHint ? (
            <AlertCircle className="w-3.5 h-3.5 text-amber-600 animate-bounce" />
          ) : status === 'ok' ? (
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
          ) : (
            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
          )}
        </div>

        {/* Status Text with Clean Typography */}
        <div className="flex items-center gap-1.5 text-xs font-semibold truncate max-w-xs md:max-w-sm">
          {hintText ? (
            <span className="text-amber-950 font-bold">Wskazówka: {hintText}</span>
          ) : status === 'typing' ? (
            <span className="text-indigo-900">AI: Widzę nowe pismo...</span>
          ) : status === 'analyzing' ? (
            <span className="text-blue-900">AI: Analizuję logikę kroku...</span>
          ) : status === 'thinking' ? (
            <span className="text-purple-900 font-bold">AI: Konsultuję z mentorem...</span>
          ) : status === 'ok' ? (
            <div className="flex items-center gap-1.5 text-emerald-900 whitespace-nowrap">
              <span className="font-bold">Krok poprawny:</span>
              {recognizedLatex ? (
                <KatexRenderer content={`$${recognizedLatex}$`} asInline className="font-mono text-slate-800" />
              ) : null}
            </div>
          ) : (
            <div className="flex items-center gap-1.5 text-slate-700 whitespace-nowrap">
              <span>AI czuwa nad tablicą</span>
              {recognizedLatex ? (
                <span className="text-blue-700 text-[11px] font-mono inline-flex items-center">
                  <KatexRenderer content={`(${recognizedLatex})`} asInline />
                </span>
              ) : null}
            </div>
          )}
        </div>

        {isWarningOrHint && (
          <span className="text-[10px] font-bold bg-amber-200/80 text-amber-950 border border-amber-300 px-2 py-0.5 rounded-full hover:bg-amber-300 transition ml-1">
            Czat →
          </span>
        )}
      </div>

      {/* 2. Frosted Mode Switcher Capsule */}
      {onToggleInterventionMode && (
        <button
          onClick={onToggleInterventionMode}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-150 hover:scale-105 active:scale-95 cursor-pointer shadow-2xs border ${
            interventionMode === 'quiet'
              ? 'bg-emerald-50 hover:bg-emerald-100/80 border-emerald-200 text-emerald-800'
              : 'bg-purple-50 hover:bg-purple-100/80 border-purple-200 text-purple-800'
          }`}
          title={
            interventionMode === 'quiet'
              ? 'Tryb: Tylko błędy (Czysta tablica przy poprawnych krokach)'
              : 'Tryb: Pełny Mentor (Komentuje każdy krok)'
          }
        >
          {interventionMode === 'quiet' ? (
            <>
              <ShieldAlert className="w-3.5 h-3.5 text-emerald-600" />
              <span className="hidden sm:inline text-[11px]">Tylko błędy</span>
            </>
          ) : (
            <>
              <MessageCircle className="w-3.5 h-3.5 text-purple-600" />
              <span className="hidden sm:inline text-[11px]">Pełny mentor</span>
            </>
          )}
        </button>
      )}
    </div>
  );
};
