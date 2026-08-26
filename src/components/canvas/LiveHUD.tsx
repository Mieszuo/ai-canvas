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
      <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-950/70 backdrop-blur-xl text-xs text-slate-400 shadow-xl border border-white/10 ring-1 ring-white/5">
        <span className="w-2 h-2 rounded-full bg-slate-500" />
        <span>Live AI: Wyłączone</span>
      </div>
    );
  }

  const isWarningOrHint = Boolean(hintText || status === 'hint');

  return (
    <div className="flex items-center gap-2 p-1 rounded-full bg-slate-950/75 backdrop-blur-2xl border border-white/15 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] ring-1 ring-white/10 select-none animate-in fade-in zoom-in-95 duration-300">
      {/* 1. Main Glass Dynamic Status Capsule */}
      <div
        onClick={isWarningOrHint ? onOpenChat : undefined}
        className={`relative flex items-center gap-2.5 px-3.5 py-1.5 rounded-full transition-all duration-300 ${
          isWarningOrHint
            ? 'bg-amber-500/25 text-amber-200 border border-amber-400/50 shadow-[0_0_20px_rgba(245,158,11,0.35)] cursor-pointer hover:scale-102 active:scale-98 animate-beam-glow'
            : status === 'typing'
            ? 'bg-indigo-500/20 text-indigo-200 border border-indigo-400/40 shadow-[0_0_15px_rgba(99,102,241,0.25)] animate-pulse'
            : status === 'analyzing'
            ? 'bg-blue-500/20 text-blue-200 border border-blue-400/40 shadow-[0_0_15px_rgba(59,130,246,0.3)] animate-pulse'
            : status === 'thinking'
            ? 'bg-purple-500/25 text-purple-200 border border-purple-400/50 shadow-[0_0_20px_rgba(168,85,247,0.35)] animate-beam-glow'
            : status === 'ok'
            ? 'bg-emerald-500/15 text-emerald-200 border border-emerald-400/40 shadow-[0_0_15px_rgba(16,185,129,0.2)]'
            : 'bg-white/5 text-slate-200 border border-white/10 hover:border-white/20'
        }`}
      >
        {/* Glowing Radar Icon Aura */}
        <div className="relative flex items-center justify-center shrink-0">
          {(status === 'typing' || status === 'analyzing' || status === 'thinking') && (
            <span className="absolute -inset-1 rounded-full bg-current opacity-40 animate-ping" />
          )}

          {status === 'typing' ? (
            <Edit3 className="w-3.5 h-3.5 text-indigo-300" />
          ) : status === 'analyzing' ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-300" />
          ) : status === 'thinking' ? (
            <Brain className="w-3.5 h-3.5 text-purple-300" />
          ) : isWarningOrHint ? (
            <AlertCircle className="w-3.5 h-3.5 text-amber-300 animate-bounce" />
          ) : status === 'ok' ? (
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
          ) : (
            <Sparkles className="w-3.5 h-3.5 text-blue-400" />
          )}
        </div>

        {/* Dynamic Context Status Text */}
        <div className="flex items-center gap-1.5 text-xs font-medium truncate max-w-xs md:max-w-sm">
          {hintText ? (
            <span className="font-bold text-amber-100">Wskazówka: {hintText}</span>
          ) : status === 'typing' ? (
            <span className="text-indigo-200 animate-pulse">Widzę nowe pismo...</span>
          ) : status === 'analyzing' ? (
            <span className="text-blue-200">Analizuję logikę kroku...</span>
          ) : status === 'thinking' ? (
            <span className="text-purple-200 font-semibold bg-clip-text text-transparent bg-gradient-to-r from-purple-300 via-indigo-200 to-blue-300 animate-beam-shimmer">
              Konsultuję z Mentorem...
            </span>
          ) : status === 'ok' ? (
            <div className="flex items-center gap-1.5 text-emerald-200">
              <span className="font-bold">Krok poprawny:</span>
              {recognizedLatex ? (
                <span className="text-white font-mono">
                  <KatexRenderer content={`$${recognizedLatex}$`} />
                </span>
              ) : null}
            </div>
          ) : (
            <div className="flex items-center gap-1.5 text-slate-300">
              <span>AI czuwa nad tablicą</span>
              {recognizedLatex ? (
                <span className="text-blue-300 text-[11px] font-mono">
                  (<KatexRenderer content={`$${recognizedLatex}$`} />)
                </span>
              ) : null}
            </div>
          )}
        </div>

        {isWarningOrHint && (
          <span className="text-[10px] font-bold bg-amber-400/20 text-amber-200 border border-amber-400/30 px-2 py-0.5 rounded-full hover:bg-amber-400/30 transition ml-1">
            Czat →
          </span>
        )}
      </div>

      {/* 2. Glassmorphic Mode Switcher Capsule */}
      {onToggleInterventionMode && (
        <button
          onClick={onToggleInterventionMode}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold backdrop-blur-md transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer shadow-inner ${
            interventionMode === 'quiet'
              ? 'bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-200 shadow-[0_0_12px_rgba(16,185,129,0.2)]'
              : 'bg-purple-500/20 hover:bg-purple-500/30 border border-purple-500/40 text-purple-200 shadow-[0_0_12px_rgba(168,85,247,0.25)]'
          }`}
          title={
            interventionMode === 'quiet'
              ? 'Tryb: Tylko błędy (Czysta tablica przy poprawnych obliczeniach)'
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
              <MessageCircle className="w-3.5 h-3.5 text-purple-300" />
              <span className="hidden sm:inline text-[11px]">Pełny mentor</span>
            </>
          )}
        </button>
      )}
    </div>
  );
};
