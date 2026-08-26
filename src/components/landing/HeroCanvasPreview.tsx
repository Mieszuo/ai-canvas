'use client';

import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  CheckCircle2,
  Bot,
  ArrowRight,
  ShieldCheck,
  MousePointer2,
  PenTool,
  HelpCircle,
  MessageCircle,
} from 'lucide-react';
import { KatexRenderer } from '../chat/KatexRenderer';

export const HeroCanvasPreview: React.FC = () => {
  const [activeStep, setActiveStep] = useState<1 | 2 | 3>(3);

  // Auto-loop animation for hero showcase
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveStep((prev) => (prev === 1 ? 2 : prev === 2 ? 3 : 1));
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="rounded-3xl border border-slate-200/90 bg-white p-3 sm:p-4 shadow-2xl shadow-blue-900/10 text-left select-none overflow-hidden">
      {/* 1. Canvas Top Mini-Header */}
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100 px-2">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 font-bold text-xs border border-blue-100">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Canvas — Podgląd na żywo</span>
          </div>
          <span className="text-[11px] text-slate-400 font-medium hidden sm:inline">
            Zadanie: Podstawianie do wyrażeń
          </span>
        </div>

        {/* Live HUD Simulation */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 text-white text-xs font-semibold shadow-sm animate-beam-glow">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span>Live AI: Aktywne</span>
          </div>
        </div>
      </div>

      {/* 2. Main Workspace (Canvas + Right Socratic Panel) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch min-h-[380px]">
        {/* Canvas Area (8 cols) */}
        <div className="lg:col-span-8 bg-slate-50/80 rounded-2xl border border-slate-200/80 p-6 sm:p-8 relative flex flex-col justify-between overflow-hidden bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:16px_16px]">
          {/* Floating Pen Indicator */}
          <div className="absolute top-4 left-4 flex items-center gap-2 px-3 py-1.5 bg-white/90 backdrop-blur rounded-full border border-slate-200/80 shadow-xs text-xs font-medium text-slate-600">
            <PenTool className="w-3.5 h-3.5 text-blue-600" />
            <span>Pióro wektorowe</span>
          </div>

          {/* Canvas Formulas & Handwritten Equations */}
          <div className="my-auto space-y-6 pt-4">
            {/* Step 1: Given Variables */}
            <div className="space-y-1">
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Dane zadania:</span>
              <div className="text-xl sm:text-2xl font-mono font-bold text-slate-800 tracking-wide flex items-center gap-6">
                <span className="px-3 py-1.5 bg-white rounded-xl border border-slate-200 shadow-2xs">
                  <KatexRenderer content="$x = 10$" />
                </span>
                <span className="px-3 py-1.5 bg-white rounded-xl border border-slate-200 shadow-2xs">
                  <KatexRenderer content="$y = 2$" />
                </span>
              </div>
            </div>

            {/* Step 2: Active Equation with Animated AI Bounding Box */}
            <div className="relative inline-block mt-4">
              {/* Outer Pulsing Beam Bounding Box */}
              <div className="p-3 sm:p-4 rounded-2xl bg-white/95 border-2 border-blue-500 shadow-xl shadow-blue-500/15 relative ring-4 ring-blue-400/20 animate-beam-glow">
                {/* Bounding Box Corner Badges */}
                <span className="absolute -top-3 left-3 bg-blue-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-md shadow-xs flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  Wykryty krok: Obliczenie sumy
                </span>

                <div className="flex items-center gap-3">
                  <span className="text-2xl sm:text-3xl font-mono font-extrabold text-blue-950">
                    <KatexRenderer content="$x + y = ?$" />
                  </span>

                  <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold border border-emerald-200 animate-in zoom-in">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    Weryfikacja OK
                  </span>
                </div>
              </div>

              {/* Floating AI Sentry Explanation Card (Attached to Bounding Box) */}
              <div className="mt-3 sm:absolute sm:top-full sm:left-6 sm:mt-3 z-10 w-full sm:w-80 bg-white rounded-xl p-3.5 border border-blue-200 shadow-xl animate-in fade-in slide-in-from-top-2 duration-300">
                <div className="flex items-center gap-2 mb-1.5">
                  <div className="w-5 h-5 rounded-md bg-blue-600 text-white flex items-center justify-center shadow-xs">
                    <Bot className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-xs font-bold text-slate-800">Sentry AI — Wyjaśnienie</span>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">
                  Podstawiamy podane wartości do wyrażenia:
                </p>
                <div className="my-1.5 p-1.5 bg-blue-50/80 rounded-lg text-xs font-mono font-bold text-blue-900 text-center border border-blue-100">
                  <KatexRenderer content="$10 + 2 = 12$" />
                </div>
                <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-slate-100">
                  <span className="font-semibold text-emerald-600">✓ Wynik poprawny</span>
                  <span className="text-blue-600 font-bold">0 tokenów (Algebra)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Canvas Bottom Status Bar */}
          <div className="pt-4 flex items-center justify-between text-xs text-slate-400 border-t border-slate-200/60 mt-4">
            <div className="flex items-center gap-2">
              <MousePointer2 className="w-3.5 h-3.5 text-blue-600" />
              <span>Zaznacz dowolny fragment, aby zapytać Mentora</span>
            </div>
            <span className="font-mono text-[11px] bg-slate-200/60 px-2 py-0.5 rounded">100% Zoom</span>
          </div>
        </div>

        {/* Socratic Mentor Chat Sidebar (4 cols) */}
        <div className="lg:col-span-4 bg-slate-900 rounded-2xl p-4 sm:p-5 text-white flex flex-col justify-between space-y-4 border border-slate-800 shadow-xl">
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-blue-600 text-white rounded-lg">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">Sokratejski Mentor AI</h4>
                <p className="text-[10px] text-slate-400">Metoda sokratejska</p>
              </div>
            </div>
            <span className="text-[10px] bg-emerald-950 text-emerald-400 border border-emerald-800/80 px-2 py-0.5 rounded-full font-semibold">
              Live Sync
            </span>
          </div>

          {/* Message Bubbles */}
          <div className="space-y-3 flex-1 overflow-y-auto text-xs">
            {/* User message */}
            <div className="flex justify-end">
              <div className="bg-blue-600 text-white p-3 rounded-2xl rounded-tr-xs max-w-[90%] leading-relaxed shadow-sm">
                Jak obliczyć wartość $x + y$?
              </div>
            </div>

            {/* Assistant message */}
            <div className="flex items-start gap-2">
              <div className="w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center shrink-0 text-[10px] mt-0.5">
                <Bot className="w-3.5 h-3.5" />
              </div>
              <div className="bg-slate-800 text-slate-200 p-3 rounded-2xl rounded-tl-xs border border-slate-700/80 leading-relaxed space-y-1.5">
                <p>
                  Świetnie! Zauważ, że z danych mamy <span className="text-blue-300 font-mono">$x = 10$</span> oraz <span className="text-blue-300 font-mono">$y = 2$</span>.
                </p>
                <p className="text-slate-300 font-medium">
                  Co otrzymasz, gdy wstawisz $10$ w miejsce $x$ i $2$ w miejsce $y$?
                </p>
              </div>
            </div>
          </div>

          {/* Quick Action Suggestion Chips in Hero Chat */}
          <div className="pt-2 border-t border-slate-800 space-y-2">
            <div className="flex gap-1.5 overflow-x-auto">
              <span className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-[10px] whitespace-nowrap border border-slate-700">
                💡 Wyjaśnij krok
              </span>
              <span className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-[10px] whitespace-nowrap border border-slate-700">
                🎯 Podaj przykład
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
