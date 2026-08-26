'use client';

import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Bot,
  X,
  Lightbulb,
  BookOpen,
  StickyNote,
  MessageSquare,
  RotateCcw,
  Edit3,
  Brain,
  CheckCircle2,
} from 'lucide-react';
import { KatexRenderer } from '../chat/KatexRenderer';

export const HeroCanvasPreview: React.FC = () => {
  // Motion Timeline Phases:
  // 0: Initial writing & neutral canvas
  // 1: Camera zoom in on equation + Top LiveHUD typing
  // 2: Bounding box appears around x + y = ? + Top LiveHUD thinking
  // 3: Dark Mentor Answer Card pops in with full solution
  const [phase, setPhase] = useState<0 | 1 | 2 | 3>(3);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  useEffect(() => {
    if (!isAutoPlaying) return;

    const interval = setInterval(() => {
      setPhase((current) => {
        if (current === 0) return 1;
        if (current === 1) return 2;
        if (current === 2) return 3;
        return 0;
      });
    }, 3800);

    return () => clearInterval(interval);
  }, [isAutoPlaying]);

  const handleRestart = () => {
    setPhase(0);
    setIsAutoPlaying(true);
  };

  return (
    <div className="relative rounded-3xl border border-slate-200/90 bg-white p-2 sm:p-3 shadow-2xl shadow-blue-900/10 text-left select-none overflow-hidden">
      {/* Top Floating Glass Bar Controls */}
      <div className="absolute top-5 left-5 right-5 z-30 flex items-center justify-between pointer-events-none">
        {/* Step Indicator Tabs */}
        <div className="pointer-events-auto flex items-center gap-1.5 p-1 rounded-full bg-white/90 backdrop-blur-md border border-slate-200/80 shadow-sm text-[11px] font-semibold text-slate-600">
          <button
            onClick={() => {
              setPhase(0);
              setIsAutoPlaying(false);
            }}
            className={`px-2.5 py-1 rounded-full transition ${
              phase === 0 ? 'bg-blue-600 text-white shadow-xs' : 'hover:text-slate-900'
            }`}
          >
            1. Zapis
          </button>
          <button
            onClick={() => {
              setPhase(1);
              setIsAutoPlaying(false);
            }}
            className={`px-2.5 py-1 rounded-full transition ${
              phase === 1 ? 'bg-blue-600 text-white shadow-xs' : 'hover:text-slate-900'
            }`}
          >
            2. Przybliżenie
          </button>
          <button
            onClick={() => {
              setPhase(2);
              setIsAutoPlaying(false);
            }}
            className={`px-2.5 py-1 rounded-full transition ${
              phase === 2 ? 'bg-blue-600 text-white shadow-xs' : 'hover:text-slate-900'
            }`}
          >
            3. Obramówka AI
          </button>
          <button
            onClick={() => {
              setPhase(3);
              setIsAutoPlaying(false);
            }}
            className={`px-2.5 py-1 rounded-full transition ${
              phase === 3 ? 'bg-blue-600 text-white shadow-xs' : 'hover:text-slate-900'
            }`}
          >
            4. Odpowiedź
          </button>
        </div>

        {/* Dynamic Island LiveHUD (Simulated at top center) */}
        <div className="pointer-events-auto flex items-center gap-2">
          {phase === 0 ? (
            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-md text-xs font-semibold text-slate-700 animate-in fade-in">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Live AI: Czuwam</span>
            </div>
          ) : phase === 1 ? (
            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 text-indigo-900 border border-indigo-200 shadow-md text-xs font-semibold animate-in zoom-in-95 duration-200 animate-beam-glow">
              <Edit3 className="w-3.5 h-3.5 text-indigo-600 animate-pulse" />
              <span>AI: Widzę nowe pismo...</span>
            </div>
          ) : phase === 2 ? (
            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-purple-50 text-purple-900 border border-purple-200 shadow-md text-xs font-bold animate-in zoom-in-95 duration-200 animate-beam-pulse-border">
              <Brain className="w-3.5 h-3.5 text-purple-600 animate-pulse" />
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-700 to-indigo-700 animate-beam-shimmer">
                AI: Konsultuję z Mentorem...
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 text-blue-900 border border-blue-200 shadow-md text-xs font-bold animate-in zoom-in-95 duration-200">
              <Sparkles className="w-3.5 h-3.5 text-blue-600" />
              <span>AI: Rozpoznano zamiar</span>
            </div>
          )}

          <button
            onClick={handleRestart}
            className="p-1.5 rounded-full bg-white/90 hover:bg-white text-slate-500 hover:text-slate-800 border border-slate-200/80 shadow-sm transition hover:scale-105 active:scale-95"
            title="Odtwórz animację od nowa"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Canvas Stage */}
      <div className="w-full min-h-[540px] sm:min-h-[580px] bg-slate-50/70 rounded-2xl border border-slate-200/80 relative flex flex-col items-center justify-center p-6 sm:p-12 overflow-hidden bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:20px_20px]">
        {/* Zoomable & Animating Canvas Stage Container */}
        <div
          className={`flex flex-col items-center transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            phase >= 1 ? 'scale-105 sm:scale-110 -translate-y-6 sm:-translate-y-8' : 'scale-100 translate-y-0'
          }`}
        >
          {/* Handwritten Equation Block */}
          <div className="flex flex-col items-center space-y-1 mb-2 text-center">
            {/* Top Variable Declarations */}
            <div className="text-2xl sm:text-3xl font-mono font-bold text-slate-800 tracking-wider">
              <KatexRenderer content="$x = 7,\; y = 5$" />
            </div>

            {/* Target Equation with Animated Bounding Box */}
            <div className="relative mt-2 flex flex-col items-center">
              {/* Formula Text */}
              <div className="text-3xl sm:text-4xl font-mono font-extrabold text-slate-900 px-6 py-2 relative z-10">
                <KatexRenderer content="$x + y = ?$" />
              </div>

              {/* Glowing Blue Bounding Box (Phase 2 & 3) */}
              <div
                className={`absolute inset-0 -inset-x-6 -inset-y-2 rounded-2xl transition-all duration-500 ease-out pointer-events-none ${
                  phase >= 2
                    ? 'border-2 border-blue-500 bg-blue-50/50 ring-4 ring-blue-400/25 opacity-100 scale-100 animate-beam-glow shadow-xl'
                    : 'border-2 border-transparent bg-transparent opacity-0 scale-95'
                }`}
              >
                {/* Dot in upper right corner matching screenshot */}
                <span className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-blue-500" />
              </div>

              {/* Connecting Diamond Pointer (Matching light glassmorphism style) */}
              {phase >= 3 && (
                <div className="w-3.5 h-3.5 bg-white rotate-45 border-t border-l border-slate-200/90 -mb-1.5 z-20 animate-in fade-in zoom-in duration-300 shadow-2xs" />
              )}

              {/* Light Glassmorphism Sentry/Mentor Answer Popover Card */}
              <div
                className={`w-[310px] sm:w-[380px] bg-white/95 backdrop-blur-2xl text-slate-800 rounded-2xl p-5 border border-slate-200/90 shadow-[0_20px_60px_rgba(0,0,0,0.14)] ring-1 ring-slate-900/5 z-20 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  phase >= 3
                    ? 'opacity-100 translate-y-0 scale-100'
                    : 'opacity-0 -translate-y-4 scale-95 pointer-events-none hidden'
                }`}
              >
                {/* Card Header */}
                <div className="flex items-start justify-between pb-3 mb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-600/30">
                      <Bot className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-xs sm:text-sm font-bold text-slate-900 leading-tight">
                        Odpowiedź Mentora AI
                      </h3>
                      <p className="text-[10px] text-blue-600 font-medium flex items-center gap-1">
                        <Sparkles className="w-2.5 h-2.5" />
                        Wyjaśnienie toku myślenia
                      </p>
                    </div>
                  </div>

                  <button className="text-slate-400 hover:text-slate-700 transition p-1">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Card Body Explanation */}
                <div className="space-y-3 text-xs leading-relaxed text-slate-700 font-medium">
                  <p>
                    Aby obliczyć <strong className="text-slate-900 font-mono">$x + y$</strong>, wystarczy wstawić w miejsce zmiennych ich wartości: <span className="text-blue-700 font-mono">$x = 5$</span> oraz <span className="text-blue-700 font-mono">$y = 7$</span>. Wtedy mamy <strong className="text-slate-900 font-mono">$5 + 7 = 12$</strong>.
                  </p>

                  {/* Sub-Actions Row (Podpowiedź, Pokaż wzór) */}
                  <div className="pt-1 flex items-center gap-2">
                    <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100/80 border border-amber-200 text-[11px] font-semibold text-amber-900 transition shadow-2xs">
                      <Lightbulb className="w-3 h-3 text-amber-600" />
                      <span>Podpowiedź ⌃</span>
                    </button>
                    <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-[11px] font-semibold text-slate-700 transition shadow-2xs">
                      <BookOpen className="w-3 h-3 text-purple-600" />
                      <span>Pokaż wzór ⌄</span>
                    </button>
                  </div>

                  {/* Expanded Hint Box (from screenshot) */}
                  <div className="p-3 bg-amber-50/90 border border-amber-200 rounded-xl text-[11px] text-amber-950 space-y-1 shadow-2xs">
                    <div className="font-bold flex items-center gap-1 text-amber-900">
                      <Lightbulb className="w-3.5 h-3.5 text-amber-600" />
                      <span>Wskazówka naprowadzająca:</span>
                    </div>
                    <p className="leading-relaxed">
                      Wstaw 5 zamiast <span className="font-mono">$x$</span> oraz 7 zamiast <span className="font-mono">$y$</span>, a następnie wykonaj dodawanie.
                    </p>
                  </div>
                </div>

                {/* Card Footer Actions */}
                <div className="pt-3.5 mt-3.5 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button className="flex items-center gap-1.5 text-xs text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200/80 rounded-lg transition font-semibold px-2.5 py-1.5 shadow-2xs">
                    <StickyNote className="w-3.5 h-3.5 text-amber-600" />
                    <span>Wstaw notatkę</span>
                  </button>

                  <button className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all duration-150 shadow-md shadow-blue-500/25 hover:scale-105 active:scale-95 cursor-pointer">
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Zapytaj na czacie →</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Status Ticker */}
        <div className="absolute bottom-4 left-6 right-6 flex items-center justify-between text-xs text-slate-400 border-t border-slate-200/60 pt-3">
          <span className="text-[11px] font-medium">
            AI Canvas Sentry: Weryfikacja krok po kroku w 0 tokenów
          </span>
          <div className="flex items-center gap-1.5 text-[11px] text-blue-600 font-semibold">
            <span>Interaktywny Tok Rozumowania</span>
          </div>
        </div>
      </div>
    </div>
  );
};
