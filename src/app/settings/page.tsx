'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  User,
  Sparkles,
  Zap,
  Brain,
  Sliders,
  LogOut,
  Check,
  Save,
  Key,
  Lock,
  ShieldAlert,
} from 'lucide-react';
import { createClient } from '@/lib/db/supabase-browser';
import { ProfilesRepository } from '@/lib/db/profiles-repository';
import { MemoryRepository, LocalStorageMemoryAdapter } from '@/lib/db/memory-repository';
import type { StudentMemory } from '@/lib/types/memory';

type SettingsTab = 'profile' | 'tutor' | 'sentry' | 'memory';

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<SettingsTab>('profile');
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [educationLevel, setEducationLevel] = useState('secondary_basic');
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>(['math']);
  const [tutorStyle, setTutorStyle] = useState('socratic');
  const [tutorVerbosity, setTutorVerbosity] = useState('balanced');
  const [liveSensitivity, setLiveSensitivity] = useState('balanced');
  const [debounceTime, setDebounceTime] = useState(1.2);
  const [openRouterKey, setOpenRouterKey] = useState('');
  const [memories, setMemories] = useState<StudentMemory[]>([]);
  const [isSaved, setIsSaved] = useState(false);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);

  const supabase = createClient();
  const profilesRepo = new ProfilesRepository();
  const memoryRepo = new MemoryRepository(new LocalStorageMemoryAdapter());

  useEffect(() => {
    // 1. Instant load from local storage first to prevent any UI freezing
    if (typeof window !== 'undefined') {
      const raw = localStorage.getItem('ai_canvas_onboarding');
      if (raw) {
        try {
          const parsed = JSON.parse(raw);
          if (parsed.educationLevel) setEducationLevel(parsed.educationLevel);
          if (parsed.tutorStyle) setTutorStyle(parsed.tutorStyle);
          if (parsed.liveSensitivity) setLiveSensitivity(parsed.liveSensitivity);
          if (parsed.subjects) setSelectedSubjects(parsed.subjects);
        } catch {
          // Ignored
        }
      }
      const savedKey = localStorage.getItem('ai_canvas_openrouter_key');
      if (savedKey) setOpenRouterKey(savedKey);
    }

    // 2. Safe non-blocking auth check with timeout
    const fetchUserWithTimeout = async () => {
      try {
        const timeoutPromise = new Promise<{ data: { user: null } }>((resolve) =>
          setTimeout(() => resolve({ data: { user: null } }), 600)
        );

        const authPromise = supabase.auth.getUser().catch(() => ({ data: { user: null } }));
        const res = (await Promise.race([authPromise, timeoutPromise])) as any;

        if (res?.data?.user) {
          const user = res.data.user;
          setUserEmail(user.email || null);
          const profile = await profilesRepo.getProfile(user.id);
          if (profile) {
            if (profile.educationLevel) setEducationLevel(profile.educationLevel);
            if (profile.tutorStyle) setTutorStyle(profile.tutorStyle);
            if (profile.liveSensitivity) setLiveSensitivity(profile.liveSensitivity);
            if (profile.subjects) setSelectedSubjects(profile.subjects);
          }
        }
      } catch {
        // Fallback to guest mode
      } finally {
        setIsLoadingAuth(false);
      }
    };

    fetchUserWithTimeout();
    memoryRepo.getCachedSessionMemories('guest-user').then(setMemories);
  }, []);

  const handleSaveAll = async () => {
    try {
      const { data } = await supabase.auth.getUser().catch(() => ({ data: { user: null } }));
      if (data?.user) {
        await profilesRepo.updateProfile(data.user.id, {
          educationLevel: educationLevel as any,
          tutorStyle: tutorStyle as any,
          liveSensitivity: liveSensitivity as any,
        });
      }
    } catch {
      // Ignored
    }

    if (typeof window !== 'undefined') {
      localStorage.setItem(
        'ai_canvas_onboarding',
        JSON.stringify({
          educationLevel,
          tutorStyle,
          liveSensitivity,
          subjects: selectedSubjects,
        })
      );
      if (openRouterKey) {
        localStorage.setItem('ai_canvas_openrouter_key', openRouterKey);
      }
    }

    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
    } catch {
      // Ignored
    }
    if (typeof window !== 'undefined') {
      localStorage.removeItem('ai_canvas_guest_mode');
    }
    window.location.href = '/login';
  };

  const toggleSubject = (subjId: string) => {
    setSelectedSubjects((prev) =>
      prev.includes(subjId) ? (prev.length > 1 ? prev.filter((s) => s !== subjId) : prev) : [...prev, subjId]
    );
  };

  const isGuest = !userEmail;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Top Bar */}
      <header className="h-16 border-b border-slate-200 bg-white/90 backdrop-blur px-6 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard"
            className="p-2 hover:bg-slate-100 rounded-xl text-slate-600 transition flex items-center gap-2 text-xs font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Wróć do Dashboardu</span>
          </Link>
          <div className="h-4 w-px bg-slate-200" />
          <h1 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Sliders className="w-4 h-4 text-blue-600" />
            Ustawienia Aplikacji & AI
          </h1>
        </div>

        <button
          onClick={handleSaveAll}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white rounded-xl text-xs font-bold shadow-md transition cursor-pointer"
        >
          {isSaved ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : <Save className="w-3.5 h-3.5" />}
          <span>{isSaved ? 'Zapisano zmiany!' : 'Zapisz ustawienia'}</span>
        </button>
      </header>

      {/* Main Settings Layout with Left Sidebar */}
      <div className="max-w-6xl w-full mx-auto px-6 py-8 flex flex-col md:flex-row gap-8 flex-1">
        {/* Left Sidebar */}
        <aside className="w-full md:w-64 shrink-0 space-y-1.5">
          <div className="px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Preferencje
          </div>

          <button
            onClick={() => setActiveTab('profile')}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-semibold text-left transition ${
              activeTab === 'profile'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-200/60'
            }`}
          >
            <User className="w-4 h-4" />
            <span>Profil & Edukacja</span>
          </button>

          <button
            onClick={() => setActiveTab('tutor')}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-semibold text-left transition ${
              activeTab === 'tutor'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-200/60'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>Sokratejski Mentor AI</span>
          </button>

          <button
            onClick={() => setActiveTab('sentry')}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-semibold text-left transition ${
              activeTab === 'sentry'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-200/60'
            }`}
          >
            <Zap className="w-4 h-4" />
            <span>Live Sentry & Klucze</span>
          </button>

          <button
            onClick={() => setActiveTab('memory')}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-semibold text-left transition ${
              activeTab === 'memory'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-200/60'
            }`}
          >
            <div className="flex items-center gap-3">
              <Brain className="w-4 h-4" />
              <span>Pamięć Ucznia (pgvector)</span>
            </div>
            {isGuest && <Lock className="w-3 h-3 opacity-60" />}
          </button>

          <div className="pt-6 mt-6 border-t border-slate-200/80">
            {!isGuest ? (
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2 px-3.5 py-2.5 rounded-2xl text-xs font-semibold text-red-600 hover:bg-red-50 transition"
              >
                <LogOut className="w-4 h-4" />
                <span>Wyloguj się</span>
              </button>
            ) : (
              <Link
                href="/login"
                className="w-full flex items-center gap-2 px-3.5 py-2.5 rounded-2xl text-xs font-semibold text-blue-600 hover:bg-blue-50 transition block"
              >
                <User className="w-4 h-4" />
                <span>Zaloguj się / Rejestracja</span>
              </Link>
            )}
          </div>
        </aside>

        {/* Right Content Panel */}
        <main className="flex-1 bg-white rounded-3xl border border-slate-200/80 p-6 md:p-8 shadow-xs">
          {/* TAB 1: Profile & Education */}
          {activeTab === 'profile' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-base font-bold text-slate-900">Profil i Poziom Edukacyjny</h2>
                <p className="text-xs text-slate-500">
                  Dostosuj swój poziom nauczania i interesujące Cię przedmioty.
                </p>
              </div>

              {/* Guest banner if not logged in */}
              {isGuest && (
                <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-2xl flex items-start gap-3 text-xs text-amber-900">
                  <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="font-bold">Korzystasz z aplikacji w Trybie Gościa</p>
                    <p className="text-[11px] text-amber-800">
                      Twoje ustawienia i tablice są zapisywane w tej przeglądarce. Aby synchronizować projekty i profil w chmurze Supabase,{' '}
                      <Link href="/login" className="underline font-bold text-amber-950">
                        zaloguj się lub utwórz darmowe konto
                      </Link>.
                    </p>
                  </div>
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Status Konta:
                  </label>
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 flex items-center justify-between">
                    <span>{userEmail || 'Uczeń Gość (Lokalna sesja)'}</span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                        userEmail
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {userEmail ? 'Zalogowany w chmurze' : 'Tryb Gościa'}
                    </span>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">
                    Poziom zaawansowania:
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {[
                      { id: 'primary', label: 'Szkoła podstawowa', desc: 'Klasy 4-8, ułamki, proste równania' },
                      { id: 'secondary_basic', label: 'Średnia — podstawowa', desc: 'Matura podstawowa, funkcje' },
                      { id: 'secondary_extended', label: 'Średnia — rozszerzona', desc: 'Matura rozszerzona, wielomiany' },
                      { id: 'higher', label: 'Studia wyższe', desc: 'Analiza, algebra liniowa' },
                    ].map((lvl) => (
                      <button
                        key={lvl.id}
                        type="button"
                        onClick={() => setEducationLevel(lvl.id)}
                        className={`p-3 rounded-2xl border text-left transition ${
                          educationLevel === lvl.id
                            ? 'border-blue-600 bg-blue-50/60 shadow-2xs font-bold text-blue-900'
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div className="text-xs">{lvl.label}</div>
                        <div className="text-[10px] text-slate-500 font-normal">{lvl.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">
                    Wybrane przedmioty nauki:
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {[
                      { id: 'math', label: '📐 Matematyka' },
                      { id: 'physics', label: '⚡ Fizyka' },
                      { id: 'cs', label: '💻 Informatyka' },
                      { id: 'chem', label: '🧪 Chemia' },
                      { id: 'general', label: '✍️ Ogólne' },
                    ].map((subj) => {
                      const isSelected = selectedSubjects.includes(subj.id);
                      return (
                        <button
                          key={subj.id}
                          type="button"
                          onClick={() => toggleSubject(subj.id)}
                          className={`p-2.5 rounded-xl border text-xs font-semibold transition flex items-center justify-between ${
                            isSelected
                              ? 'border-blue-600 bg-blue-50 text-blue-900'
                              : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          <span>{subj.label}</span>
                          {isSelected && <Check className="w-3.5 h-3.5 text-blue-600" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Socratic Mentor */}
          {activeTab === 'tutor' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-base font-bold text-slate-900">Styl i Zachowanie Mentora AI</h2>
                <p className="text-xs text-slate-500">
                  Skonfiguruj metodykę dydaktyczną asystenta na prawym panelu czatu.
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">
                    Główny styl dydaktyczny:
                  </label>
                  <div className="space-y-2">
                    {[
                      {
                        id: 'socratic',
                        title: '🦉 Metoda Sokratejska (Rekomendowana)',
                        desc: 'AI nigdy nie podaje gotowych rozwiązań. Zadaje pytania naprowadzające i uczy samodzielnego myślenia.',
                      },
                      {
                        id: 'practical',
                        title: '🛠️ Praktyczny Przewodnik',
                        desc: 'AI natychmiast wskazuje, co poszło nie tak i sugeruje poprawny wzór lub krok.',
                      },
                      {
                        id: 'subtle',
                        title: '🎯 Dyskretny Weryfikator',
                        desc: 'AI wtrąca się tylko przy poważnych błędach, dając Ci maksymalną swobodę.',
                      },
                    ].map((style) => (
                      <button
                        key={style.id}
                        type="button"
                        onClick={() => setTutorStyle(style.id)}
                        className={`w-full p-3.5 rounded-2xl border text-left transition ${
                          tutorStyle === style.id
                            ? 'border-blue-600 bg-blue-50/60 shadow-2xs font-bold text-blue-900'
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div className="text-xs mb-0.5">{style.title}</div>
                        <div className="text-[11px] text-slate-500 font-normal">{style.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">
                    Szczegółowość odpowiedzi:
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'concise', label: 'Zwięzłe (1-2 zdania)' },
                      { id: 'balanced', label: 'Zrównoważone' },
                      { id: 'detailed', label: 'Szczegółowe z teorią' },
                    ].map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setTutorVerbosity(v.id)}
                        className={`p-2.5 rounded-xl border text-center text-xs transition ${
                          tutorVerbosity === v.id
                            ? 'border-blue-600 bg-blue-50 text-blue-900 font-bold'
                            : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {v.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: Live Sentry */}
          {activeTab === 'sentry' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-base font-bold text-slate-900">Live Sentry & Integracje AI</h2>
                <p className="text-xs text-slate-500">
                  Konfiguracja silnika weryfikacji w czasie rzeczywistym i kluczy API.
                </p>
              </div>

              <div className="space-y-5">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">
                    Czułość weryfikacji Live Sentry:
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      {
                        id: 'balanced',
                        title: '⚡ Na bieżąco',
                        desc: 'Dymki ze wskazówkami w miejscu pisma (x, y) + wskaźnik w Live HUD.',
                      },
                      {
                        id: 'hud_only',
                        title: '💡 Dyskretnie (Tylko HUD)',
                        desc: 'Tylko cichy wskaźnik stanu w pasku HUD bez wyskakujących dymków na tablicy.',
                      },
                    ].map((sens) => (
                      <button
                        key={sens.id}
                        type="button"
                        onClick={() => setLiveSensitivity(sens.id)}
                        className={`p-3.5 rounded-2xl border text-left transition ${
                          liveSensitivity === sens.id
                            ? 'border-blue-600 bg-blue-50/60 shadow-2xs font-bold text-blue-900'
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div className="text-xs mb-0.5">{sens.title}</div>
                        <div className="text-[11px] text-slate-500 font-normal">{sens.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-bold text-slate-700">
                      Opóźnienie weryfikacji (Debounce):
                    </label>
                    <span className="text-xs font-mono font-bold text-blue-600">
                      {debounceTime.toFixed(1)}s
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0.8"
                    max="2.5"
                    step="0.1"
                    value={debounceTime}
                    onChange={(e) => setDebounceTime(parseFloat(e.target.value))}
                    className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                  />
                  <span className="text-[10px] text-slate-400 block mt-1">
                    Czas oczekiwania od ostatniego pociągnięcia pędzla przed uruchomieniem weryfikacji.
                  </span>
                </div>

                <div className="pt-2 border-t border-slate-100">
                  <label className="text-xs font-bold text-slate-700 block mb-1 flex items-center gap-1.5">
                    <Key className="w-3.5 h-3.5 text-blue-600" />
                    Własny klucz OpenRouter API (opcjonalny):
                  </label>
                  <input
                    type="password"
                    value={openRouterKey}
                    onChange={(e) => setOpenRouterKey(e.target.value)}
                    placeholder="sk-or-v1-..."
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 font-mono"
                  />
                  <span className="text-[10px] text-slate-400 block mt-1">
                    Domyślnie aplikacja korzysta z wbudowanych darmowych modeli wizyjnych i tekstowych.
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: Memory (pgvector) */}
          {activeTab === 'memory' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-base font-bold text-slate-900">Pamięć Asocjacyjna Ucznia (`pgvector`)</h2>
                <p className="text-xs text-slate-500">
                  Wzorce błędów, nawyków i opanowanych pojęć zapisane w semantycznej bazie wektorowej.
                </p>
              </div>

              {/* Locked state for guests */}
              {isGuest ? (
                <div className="p-8 text-center bg-slate-50 rounded-3xl border border-slate-200 space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center mx-auto">
                    <Lock className="w-6 h-6" />
                  </div>
                  <div className="space-y-1 max-w-sm mx-auto">
                    <h3 className="text-sm font-bold text-slate-900">
                      Wymagane zalogowane konto
                    </h3>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      Pamięć długotrwała w `pgvector`, asocjacyjny profil trudności oraz automatyczna synteza błędów przez Reflector Agenta wymagają aktywnego konta.
                    </p>
                  </div>
                  <Link
                    href="/login"
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md transition"
                  >
                    Zaloguj się lub Zarejestruj
                  </Link>
                </div>
              ) : memories.length === 0 ? (
                <div className="p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                  <Brain className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                  <p className="text-xs text-slate-600 font-semibold mb-1">
                    Brak zarejestrowanych wzorców w pgvector
                  </p>
                  <p className="text-[11px] text-slate-400 max-w-xs mx-auto">
                    W miarę rozwiązywania zadań na tablicy, Reflector Agent automatycznie zapisze Twoje postępy.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {memories.map((mem) => (
                    <div
                      key={mem.id}
                      className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-2xl flex items-center justify-between"
                    >
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700 bg-blue-100 px-2 py-0.5 rounded">
                            {mem.memoryType}
                          </span>
                          <span className="text-xs font-bold text-slate-800">{mem.concept}</span>
                        </div>
                        <p className="text-xs text-slate-600">{mem.description}</p>
                      </div>
                      <span className="text-[10px] font-mono text-slate-400">
                        x{mem.occurrenceCount}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
