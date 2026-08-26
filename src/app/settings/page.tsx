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
      } else {
        localStorage.removeItem('ai_canvas_openrouter_key');
      }
    }

    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2500);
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
    <div className="min-h-screen bg-slate-50/80 text-slate-900 flex flex-col">
      {/* Top Bar */}
      <header className="h-16 border-b border-slate-200/80 bg-white/90 backdrop-blur px-6 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard"
            className="p-2 hover:bg-slate-100 rounded-lg text-slate-600 transition flex items-center gap-2 text-xs font-semibold"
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
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white rounded-lg text-xs font-semibold shadow-sm transition cursor-pointer"
        >
          {isSaved ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : <Save className="w-3.5 h-3.5" />}
          <span>{isSaved ? 'Zapisano zmiany!' : 'Zapisz ustawienia'}</span>
        </button>
      </header>

      {/* Main Settings Layout with Sleek Left Sidebar */}
      <div className="max-w-6xl w-full mx-auto px-6 py-8 flex flex-col md:flex-row gap-8 flex-1">
        {/* Left Sidebar */}
        <aside className="w-full md:w-60 shrink-0 space-y-1">
          <div className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Preferencje
          </div>

          <button
            onClick={() => setActiveTab('profile')}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-left transition ${
              activeTab === 'profile'
                ? 'bg-blue-600 text-white shadow-2xs'
                : 'text-slate-600 hover:bg-slate-200/60 hover:text-slate-900'
            }`}
          >
            <User className="w-4 h-4" />
            <span>Profil & Edukacja</span>
          </button>

          <button
            onClick={() => setActiveTab('tutor')}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-left transition ${
              activeTab === 'tutor'
                ? 'bg-blue-600 text-white shadow-2xs'
                : 'text-slate-600 hover:bg-slate-200/60 hover:text-slate-900'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>Sokratejski Mentor AI</span>
          </button>

          <button
            onClick={() => setActiveTab('sentry')}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-left transition ${
              activeTab === 'sentry'
                ? 'bg-blue-600 text-white shadow-2xs'
                : 'text-slate-600 hover:bg-slate-200/60 hover:text-slate-900'
            }`}
          >
            <Zap className="w-4 h-4" />
            <span>Live Sentry & Klucze</span>
          </button>

          <button
            onClick={() => setActiveTab('memory')}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold text-left transition ${
              activeTab === 'memory'
                ? 'bg-blue-600 text-white shadow-2xs'
                : 'text-slate-600 hover:bg-slate-200/60 hover:text-slate-900'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Brain className="w-4 h-4" />
              <span>Pamięć Ucznia (pgvector)</span>
            </div>
            {isGuest && <Lock className="w-3.5 h-3.5 opacity-60" />}
          </button>

          <div className="pt-4 mt-4 border-t border-slate-200/80">
            {!isGuest ? (
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-red-600 hover:bg-red-50 transition cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Wyloguj się</span>
              </button>
            ) : (
              <Link
                href="/login"
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-blue-600 hover:bg-blue-50 transition block"
              >
                <User className="w-4 h-4" />
                <span>Zaloguj się / Rejestracja</span>
              </Link>
            )}
          </div>
        </aside>

        {/* Right Content Panel with Crisp Modern Radius */}
        <main className="flex-1 bg-white rounded-xl border border-slate-200/80 p-6 md:p-8 shadow-xs">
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
                <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-lg flex items-start gap-3 text-xs text-amber-900">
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
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700 flex items-center justify-between">
                    <span>{userEmail || 'Uczeń Gość (Lokalna sesja)'}</span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded ${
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
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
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
                        className={`p-3 rounded-lg border text-left transition ${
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
                          className={`p-2.5 rounded-lg border text-xs font-semibold transition flex items-center justify-between ${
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
                        className={`w-full p-3.5 rounded-lg border text-left transition ${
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
                        className={`p-2.5 rounded-lg border text-center text-xs transition ${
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
                  Parametry weryfikacji w czasie rzeczywistym oraz własny klucz API.
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">
                    Czułość weryfikatora Live:
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'strict', label: 'Rygorystyczna (każdy krok)' },
                      { id: 'balanced', label: 'Zrównoważona' },
                      { id: 'lenient', label: 'Tylko kluczowe błędy' },
                    ].map((sens) => (
                      <button
                        key={sens.id}
                        type="button"
                        onClick={() => setLiveSensitivity(sens.id)}
                        className={`p-2.5 rounded-lg border text-center text-xs transition ${
                          liveSensitivity === sens.id
                            ? 'border-blue-600 bg-blue-50 text-blue-900 font-bold'
                            : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {sens.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">
                    Czas oczekiwania po zakończeniu pisania (Debounce): {debounceTime}s
                  </label>
                  <input
                    type="range"
                    min="0.8"
                    max="2.5"
                    step="0.1"
                    value={debounceTime}
                    onChange={(e) => setDebounceTime(parseFloat(e.target.value))}
                    className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                    <span>Szybko (0.8s)</span>
                    <span>Standardowo (1.2s)</span>
                    <span>Spokojnie (2.5s)</span>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 space-y-2">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <Key className="w-3.5 h-3.5 text-blue-600" />
                    <span>Własny klucz OpenRouter API (Opcjonalnie):</span>
                  </label>
                  <p className="text-[11px] text-slate-500">
                    Domyślnie aplikacja korzysta z wbudowanej konfiguracji. Możesz podać swój klucz OpenRouter, aby odblokować dowolne modele.
                  </p>
                  <input
                    type="password"
                    value={openRouterKey}
                    onChange={(e) => setOpenRouterKey(e.target.value)}
                    placeholder="sk-or-v1-..."
                    className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: Student Memory */}
          {activeTab === 'memory' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-base font-bold text-slate-900">Długoterminowa Pamięć Ucznia (pgvector)</h2>
                <p className="text-xs text-slate-500">
                  Wzorce i nawyki zidentyfikowane przez asynchronicznego Reflector Workera.
                </p>
              </div>

              {isGuest ? (
                <div className="p-6 bg-slate-50 border border-slate-200 rounded-xl text-center space-y-3">
                  <div className="w-10 h-10 rounded-lg bg-slate-200 text-slate-600 flex items-center justify-center mx-auto">
                    <Lock className="w-5 h-5" />
                  </div>
                  <h3 className="text-xs font-bold text-slate-800">Wymagane zalogowanie</h3>
                  <p className="text-[11px] text-slate-500 max-w-sm mx-auto">
                    Baza wiedzy i pamięć semantyczna pgvector są aktywne dla zalogowanych użytkowników.
                  </p>
                  <Link
                    href="/login"
                    className="inline-block px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-semibold shadow-sm hover:bg-blue-700 transition"
                  >
                    Zaloguj się teraz
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {memories.length === 0 ? (
                    <div className="p-8 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200 text-xs text-slate-500">
                      Brak zarejestrowanych wzorców. Rozpocznij rozwiązywanie zadań na tablicy, a AI zacznie budować Twój profil wiedzy.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {memories.map((mem) => (
                        <div
                          key={mem.id}
                          className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs flex items-center justify-between"
                        >
                          <div>
                            <span className="font-semibold text-slate-800">{mem.concept}</span>
                            <p className="text-[11px] text-slate-600 mt-0.5">{mem.description}</p>
                            <span className="text-[10px] text-slate-400 block mt-0.5">
                              Typ: {mem.memoryType} • Wystąpień: {mem.occurrenceCount}
                            </span>
                          </div>
                          <span className="text-[10px] text-slate-400">
                            {new Date(mem.lastDetectedAt).toLocaleDateString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
