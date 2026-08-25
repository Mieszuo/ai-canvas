'use client';

import React from 'react';
import Link from 'next/link';
import {
  Sparkles,
  ArrowRight,
  Zap,
  Brain,
  Bot,
  Layers,
  CheckCircle2,
  BookOpen,
  Cpu,
  ShieldCheck,
  Compass,
} from 'lucide-react';
import { KatexRenderer } from '@/components/chat/KatexRenderer';
import { MATH_TEMPLATES } from '@/lib/templates/math-templates';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white text-slate-900 selection:bg-blue-100 selection:text-blue-900 flex flex-col">
      {/* 1. Header Navigation */}
      <header className="h-20 border-b border-slate-100 bg-white/80 backdrop-blur sticky top-0 z-40 px-6 sm:px-12">
        <div className="max-w-7xl h-full mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <span className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
                AI Canvas
                <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-100">
                  Live Sentry
                </span>
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-xs font-semibold text-slate-600">
            <a href="#funkcje" className="hover:text-blue-600 transition">Funkcje</a>
            <a href="#jak-to-dziala" className="hover:text-blue-600 transition">Jak to działa</a>
            <a href="#szablony" className="hover:text-blue-600 transition">Szablony zadań</a>
            <a href="#metodyka" className="hover:text-blue-600 transition">Metoda Sokratejska</a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="px-4 py-2 text-xs font-bold text-slate-700 hover:text-slate-900 hover:bg-slate-50 rounded-xl transition"
            >
              Zaloguj się
            </Link>
            <Link
              href="/dashboard"
              className="flex items-center gap-1.5 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-500/20 transition"
            >
              <span>Otwórz Tablicę</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* 2. Hero Section */}
      <section className="pt-16 pb-24 px-6 sm:px-12 bg-linear-to-b from-blue-50/50 via-white to-white overflow-hidden relative">
        <div className="max-w-6xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200/80 text-blue-800 text-xs font-semibold shadow-2xs">
            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
            <span>Nowa Generacja Edukacji AI • Deterministyczna Weryfikacja Live</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold text-slate-900 tracking-tight leading-tight max-w-4xl mx-auto">
            Inteligentna tablica, która <span className="text-transparent bg-clip-text bg-linear-to-r from-blue-600 to-indigo-600">rozumie Twój tok myślenia.</span>
          </h1>

          <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Rysuj, wpisuj formuły i rozwiązuj zadania na wektorowym canvasie. Nasz asystent weryfikuje każdy krok w czasie rzeczywistym, uczy metodą sokratejską i zapamiętuje Twoje nawyki.
          </p>

          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <Link
              href="/dashboard"
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-4 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white rounded-2xl text-sm font-bold shadow-xl shadow-blue-500/25 transition"
            >
              <span>Rozpocznij za darmo bez logowania</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/canvas/demo-equations"
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-4 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-2xl text-sm font-bold shadow-xs transition"
            >
              <span>Zobacz interaktywne demo</span>
            </Link>
          </div>

          {/* Interactive Mockup Preview */}
          <div className="pt-12 max-w-5xl mx-auto">
            <div className="rounded-3xl border border-slate-200/80 bg-white p-3 shadow-2xl shadow-blue-900/10">
              <div className="bg-slate-900 rounded-2xl p-6 sm:p-8 text-white flex flex-col lg:flex-row gap-6 items-center justify-between text-left relative overflow-hidden">
                {/* Board Preview */}
                <div className="space-y-4 flex-1">
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span>Live Sentry: Czuwam w czasie rzeczywistym</span>
                  </div>

                  <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-4 font-mono text-sm space-y-2">
                    <div className="text-slate-400">Krok 1: $2x + 3 = 7$</div>
                    <div className="text-slate-300">Krok 2: $2x = 4$ <span className="text-emerald-400 text-xs font-sans">✓ OK</span></div>
                    <div className="text-white font-bold">Krok 3: $x = 2$ <span className="text-emerald-400 text-xs font-sans">✓ Wynik poprawny</span></div>
                  </div>

                  {/* Marker Pin */}
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500 text-amber-950 text-xs font-bold shadow-lg">
                    <Sparkles className="w-3.5 h-3.5 text-amber-900" />
                    <span>Wskazówka AI: Świetnie! Wykonałeś redukcję wyrazów.</span>
                  </div>
                </div>

                {/* Socratic Mentor Bubble */}
                <div className="w-full lg:w-80 bg-slate-800/90 border border-slate-700 rounded-2xl p-4 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-blue-400">
                    <Bot className="w-4 h-4" />
                    <span>Sokratejski Mentor AI</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    „Zauważ, że po odjęciu 3 otrzymałeś $2x=4$. Co było Twoim kolejnym logicznym krokiem?”
                  </p>
                  <div className="pt-2 border-t border-slate-700/60 flex items-center justify-between text-[11px] text-purple-400 font-semibold cursor-pointer hover:underline">
                    <span>🔍 Zobacz: Explain My Work</span>
                    <span>→</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Four Core Pillars Section */}
      <section id="funkcje" className="py-20 px-6 sm:px-12 bg-slate-50 border-y border-slate-100">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center space-y-3 max-w-2xl mx-auto">
            <h2 className="text-xs font-bold uppercase tracking-wider text-blue-600">Dlaczego AI Canvas?</h2>
            <p className="text-2xl sm:text-3xl font-bold text-slate-900">
              Inżynieria edukacyjna zoptymalizowana pod prawdziwe zrozumienie
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Pillar 1 */}
            <div className="p-6 bg-white rounded-3xl border border-slate-200/80 shadow-xs space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Zap className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">Live Sentry (0 tokenów)</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Deterministyczne sprawdzanie reguł algebraicznych i przekształceń bez opóźnień i bez zbędnych kosztów API.
              </p>
            </div>

            {/* Pillar 2 */}
            <div className="p-6 bg-white rounded-3xl border border-slate-200/80 shadow-xs space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <Bot className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">Metoda Sokratejska</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                AI nie podaje gotowych odpowiedzi na tacy. Zadaje pytania naprowadzające, które uczą logicznego myślenia.
              </p>
            </div>

            {/* Pillar 3 */}
            <div className="p-6 bg-white rounded-3xl border border-slate-200/80 shadow-xs space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center">
                <Compass className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">„Explain My Work”</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Zaznacz fragment swoich obliczeń na tablicy, a AI zrekonstruuje i wyjaśni cały ciąg Twojego rozumowania.
              </p>
            </div>

            {/* Pillar 4 */}
            <div className="p-6 bg-white rounded-3xl border border-slate-200/80 shadow-xs space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <Brain className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">Pamięć w pgvector</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Baza wektorowa Supabase zapamiętuje Twoje typowe błędy i sukcesy, dostosowując wsparcie do Twoich potrzeb.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Ready Templates Section */}
      <section id="szablony" className="py-20 px-6 sm:px-12 bg-white">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-blue-600">Gotowe Plansze</h2>
              <p className="text-2xl sm:text-3xl font-bold text-slate-900">
                Wybierz temat i zacznij ćwiczyć
              </p>
            </div>
            <Link
              href="/dashboard"
              className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              <span>Zobacz wszystkie szablony</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {MATH_TEMPLATES.map((tmpl) => (
              <Link
                key={tmpl.id}
                href={`/dashboard`}
                className="group p-5 bg-slate-50 rounded-3xl border border-slate-200/80 hover:border-blue-400 hover:bg-white hover:shadow-lg transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700 bg-blue-100 px-2 py-0.5 rounded">
                      {tmpl.category}
                    </span>
                    <span className="text-[10px] text-slate-400">{tmpl.difficulty}</span>
                  </div>
                  <h3 className="text-xs font-bold text-slate-900 group-hover:text-blue-600 transition mb-1">
                    {tmpl.title}
                  </h3>
                  <p className="text-[11px] text-slate-500 mb-4">{tmpl.description}</p>
                </div>

                <div className="pt-3 border-t border-slate-200/60 flex items-center justify-between text-xs font-mono text-slate-700">
                  <KatexRenderer content={`$${tmpl.sampleFormula}$`} />
                  <div className="w-6 h-6 rounded-full bg-white group-hover:bg-blue-600 group-hover:text-white flex items-center justify-center transition shadow-2xs">
                    <ArrowRight className="w-3 h-3" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. CTA Bottom Banner */}
      <section className="py-16 px-6 sm:px-12 bg-blue-600 text-white">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Gotowy, aby przenieść swoją naukę na wyższy poziom?
          </h2>
          <p className="text-sm sm:text-base text-blue-100 max-w-xl mx-auto">
            Dołącz do uczniów rozwiązujących zadania z inteligentną asystą toku rozumowania w czasie rzeczywistym.
          </p>
          <div className="pt-2">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 px-8 py-4 bg-white text-blue-700 hover:bg-blue-50 active:scale-95 rounded-2xl text-sm font-bold shadow-xl transition"
            >
              <span>Otwórz darmową tablicę</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 6. Footer */}
      <footer className="py-8 px-6 sm:px-12 border-t border-slate-100 text-xs text-slate-400">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 font-semibold text-slate-600">
            <Sparkles className="w-4 h-4 text-blue-600" />
            <span>AI Canvas • Intelligent Educational Whiteboard</span>
          </div>
          <div>
            Zbudowane z Next.js 15, Bun, tldraw, KaTeX & Supabase pgvector.
          </div>
        </div>
      </footer>
    </div>
  );
}
