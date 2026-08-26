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

      {/* 2. Hero Section with Canvas Dot Grid Background */}
      <section className="pt-20 pb-28 px-6 sm:px-12 bg-linear-to-b from-slate-50/70 via-white to-white overflow-hidden relative">
        {/* Authentic Canvas Dot Grid Pattern */}
        <div
          className="absolute inset-0 pointer-events-none z-0"
          style={{
            backgroundImage: 'radial-gradient(rgba(100, 116, 139, 0.28) 1.5px, transparent 1.5px)',
            backgroundSize: '24px 24px',
            maskImage: 'radial-gradient(ellipse at center, black 40%, transparent 85%)',
            WebkitMaskImage: 'radial-gradient(ellipse at center, black 40%, transparent 85%)',
          }}
        />

        {/* Ambient Gradient Glows */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-blue-400/10 rounded-full blur-3xl pointer-events-none z-0" />
        <div className="absolute top-1/3 left-1/3 w-[400px] h-[250px] bg-indigo-400/10 rounded-full blur-3xl pointer-events-none z-0" />

        <div className="max-w-6xl mx-auto text-center space-y-6 relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50/90 backdrop-blur border border-blue-200/80 text-blue-800 text-xs font-semibold shadow-2xs">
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
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-4 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white rounded-2xl text-sm font-bold shadow-xl shadow-blue-500/25 transition cursor-pointer"
            >
              <span>Rozpocznij za darmo bez logowania</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/canvas/demo-equations"
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-4 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-2xl text-sm font-bold shadow-xs transition cursor-pointer"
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

                {/* Socratic Mentor Chat Preview */}
                <div className="w-full lg:w-80 bg-slate-800/90 border border-slate-700 rounded-xl p-4 space-y-3 shadow-xl">
                  <div className="flex items-center gap-2 text-xs font-bold text-blue-400">
                    <Bot className="w-4 h-4" />
                    <span>Sokratejski Mentor AI</span>
                  </div>
                  <div className="text-xs text-slate-300 bg-slate-900/80 p-3 rounded-lg border border-slate-700/60 leading-relaxed">
                    „Zauważyłem, że przeniosłeś $3$ na drugą stronę i zmieniłeś znak na przeciwny. Co planujesz teraz zrobić ze współczynnikiem $2$?”
                  </div>
                  <div className="flex gap-2">
                    <span className="text-[10px] bg-blue-900/60 text-blue-300 border border-blue-700/50 px-2 py-1 rounded-md">
                      Explain My Work
                    </span>
                    <span className="text-[10px] bg-emerald-900/60 text-emerald-300 border border-emerald-700/50 px-2 py-1 rounded-md">
                      0 tokenów (Algebra)
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Core Pillars (4 filary systemu) */}
      <section id="funkcje" className="py-20 px-6 sm:px-12 bg-slate-50/50 border-t border-slate-100">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-blue-600">Architektura Przyszłości</h2>
            <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">4 Filary Inteligentnego Canvasu</p>
            <p className="text-xs sm:text-sm text-slate-500">
              Połączenie deterministycznej algebry z zaawansowanymi modelami dedukcyjnymi.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <Zap className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">Live Sentry (0 Tokenów)</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Deterministyczny silnik sprawdza poprawność algebraiczną lokalnie, dając natychmiastową informację zwrotną bez opóźnień.
              </p>
            </div>

            <div className="p-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
              <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                <Brain className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">Explain My Work</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Zaznacz dowolny fragment na tablicy, a AI zrekonstruuje Twój tok myślenia i wyjaśni cel wykonanych przekształceń.
              </p>
            </div>

            <div className="p-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <Bot className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">Metoda Sokratejska</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Tutor nigdy nie podaje gotowych odpowiedzi na tacy. Zadaje pytania naprowadzające, które uczą samodzielnego myślenia.
              </p>
            </div>

            <div className="p-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Layers className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">Pamięć Wektorowa pgvector</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Asynchroniczny Reflector Worker analizuje powtarzające się nawyki, błędy i sukcesy, adaptując styl nauczania do Twoich potrzeb.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Ready Math Templates Carousel Section */}
      <section id="szablony" className="py-20 px-6 sm:px-12 bg-white">
        <div className="max-w-6xl mx-auto space-y-10">
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4">
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-blue-600">Gotowe Zadania</h2>
              <p className="text-2xl font-extrabold text-slate-900">Rozpocznij od szablonu edukacyjnego</p>
            </div>
            <Link
              href="/dashboard"
              className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              Zobacz wszystkie szablony w dashboardzie →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {MATH_TEMPLATES.slice(1, 5).map((tmpl) => (
              <div
                key={tmpl.id}
                className="p-4 rounded-2xl border border-slate-200 hover:border-blue-300 hover:shadow-md transition flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[10px] font-semibold">
                    <span className="text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                      {tmpl.category.toUpperCase()}
                    </span>
                    <span className="text-slate-400 capitalize">{tmpl.difficulty}</span>
                  </div>
                  <h3 className="text-xs font-bold text-slate-900">{tmpl.title}</h3>
                  <p className="text-[11px] text-slate-500 leading-relaxed">{tmpl.description}</p>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <span className="font-mono text-xs text-slate-700 font-semibold truncate max-w-[140px]">
                    <KatexRenderer content={`$${tmpl.sampleFormula}$`} />
                  </span>
                  <Link
                    href={`/dashboard?template=${tmpl.id}`}
                    className="p-1.5 bg-blue-50 hover:bg-blue-600 text-blue-600 hover:text-white rounded-lg transition hover:scale-105 active:scale-95 cursor-pointer"
                    title="Otwórz szablon"
                  >
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. CTA Footer */}
      <footer className="mt-auto py-12 px-6 sm:px-12 bg-slate-900 text-white">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-blue-400" />
            <span className="font-bold text-white">AI Canvas</span>
            <span>— Nowa jakość w edukacji matematycznej</span>
          </div>
          <div>
            <span>Zbudowano na Next.js 15, Bun, tldraw, Supabase & OpenRouter</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
