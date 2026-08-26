'use client';

import React, { useState } from 'react';
import { Sparkles, Check, ArrowRight, BookOpen, Layers, Settings, X } from 'lucide-react';

export interface OnboardingModalProps {
  isOpen: boolean;
  onComplete: (preferences: OnboardingPreferences) => void;
  onClose?: () => void;
}

export interface OnboardingPreferences {
  subjects: string[];
  educationLevel: string;
  tutorStyle: string;
  liveSensitivity: string;
}

const AVAILABLE_SUBJECTS = [
  { id: 'math', label: 'Matematyka', icon: '📐', desc: 'Algebra, analiza, równania, geometria' },
  { id: 'physics', label: 'Fizyka i astronomia', icon: '⚡', desc: 'Dynamika, kinematyka, jednostki' },
  { id: 'cs', label: 'Informatyka', icon: '💻', desc: 'Algorytmy, logika, pseudokod' },
  { id: 'chem', label: 'Chemia', icon: '🧪', desc: 'Reakcje, stechiometria, wzory' },
  { id: 'general', label: 'Ogólne notatki', icon: '✍️', desc: 'Dowolne schematy i rysunki' },
];

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  isOpen,
  onComplete,
  onClose,
}) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>(['math']);
  const [educationLevel, setEducationLevel] = useState('secondary_basic');
  const [tutorStyle, setTutorStyle] = useState('socratic');
  const [liveSensitivity, setLiveSensitivity] = useState('balanced');

  if (!isOpen) return null;

  const toggleSubject = (id: string) => {
    setSelectedSubjects((prev) =>
      prev.includes(id) ? (prev.length > 1 ? prev.filter((s) => s !== id) : prev) : [...prev, id]
    );
  };

  const handleFinish = () => {
    const prefs: OnboardingPreferences = {
      subjects: selectedSubjects,
      educationLevel,
      tutorStyle,
      liveSensitivity,
    };
    if (typeof window !== 'undefined') {
      localStorage.setItem('ai_canvas_onboarding', JSON.stringify(prefs));
    }
    onComplete(prefs);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-xl max-w-lg w-full p-6 shadow-xl border border-slate-200/80 flex flex-col relative animate-in zoom-in-95 duration-200">
        {onClose && (
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-700 rounded-md hover:bg-slate-100 transition"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        {/* Step Indicator */}
        <div className="flex items-center gap-1.5 mb-6">
          <div className={`h-1.5 flex-1 rounded-full ${step >= 1 ? 'bg-blue-600' : 'bg-slate-100'}`} />
          <div className={`h-1.5 flex-1 rounded-full ${step >= 2 ? 'bg-blue-600' : 'bg-slate-100'}`} />
          <div className={`h-1.5 flex-1 rounded-full ${step >= 3 ? 'bg-blue-600' : 'bg-slate-100'}`} />
        </div>

        {/* Step 1: Subjects */}
        {step === 1 && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-blue-600">
              <BookOpen className="w-5 h-5" />
              <span className="text-xs font-bold uppercase tracking-wider">Krok 1 z 3</span>
            </div>
            <h2 className="text-lg font-bold text-slate-900">Jakich dziedzin chcesz się uczyć?</h2>
            <p className="text-xs text-slate-500">
              Wybierz przedmioty, które Cię interesują. Pomoże to mentorowi AI dobrać odpowiednie wzorce.
            </p>

            <div className="grid grid-cols-1 gap-2 pt-2">
              {AVAILABLE_SUBJECTS.map((subj) => {
                const isSelected = selectedSubjects.includes(subj.id);
                return (
                  <button
                    key={subj.id}
                    onClick={() => toggleSubject(subj.id)}
                    className={`flex items-center justify-between p-3 rounded-lg border text-left transition-all ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/50 shadow-2xs'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-xl">{subj.icon}</span>
                      <div>
                        <div className="text-xs font-bold text-slate-800">{subj.label}</div>
                        <div className="text-[10px] text-slate-500">{subj.desc}</div>
                      </div>
                    </div>
                    {isSelected && (
                      <div className="w-4 h-4 rounded-md bg-blue-600 text-white flex items-center justify-center">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Quick Skip Notification & Button */}
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <button
                onClick={handleFinish}
                className="text-slate-500 hover:text-slate-800 font-medium underline cursor-pointer"
              >
                Pomiń i przejdź do tablicy
              </button>
              <button
                onClick={() => setStep(2)}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold shadow-2xs transition cursor-pointer"
              >
                Dalej
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <p className="text-[10px] text-slate-400 text-center flex items-center justify-center gap-1">
              <Settings className="w-3 h-3" />
              Styl mentora i czułość sprawdzania możesz w każdej chwili zmienić w Ustawieniach.
            </p>
          </div>
        )}

        {/* Step 2: Education Level */}
        {step === 2 && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-blue-600">
              <Layers className="w-5 h-5" />
              <span className="text-xs font-bold uppercase tracking-wider">Krok 2 z 3</span>
            </div>
            <h2 className="text-lg font-bold text-slate-900">Jaki jest Twój poziom edukacyjny?</h2>

            <div className="space-y-2 pt-2">
              {[
                { id: 'primary', label: 'Szkoła podstawowa', desc: 'Podstawy algebry, ułamki, proste równania' },
                { id: 'secondary_basic', label: 'Szkoła średnia — poziom podstawowy', desc: 'Matura podstawowa, równania kwadratowe' },
                { id: 'secondary_extended', label: 'Szkoła średnia — poziom rozszerzony', desc: 'Matura rozszerzona, wielomiany, analiza' },
                { id: 'higher', label: 'Studia / Poziom akademicki', desc: 'Analiza matematyczna, algebra liniowa' },
              ].map((lvl) => (
                <button
                  key={lvl.id}
                  onClick={() => setEducationLevel(lvl.id)}
                  className={`w-full p-3 rounded-lg border text-left transition-all flex items-center justify-between ${
                    educationLevel === lvl.id
                      ? 'border-blue-600 bg-blue-50/50 shadow-2xs'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div>
                    <div className="text-xs font-bold text-slate-800">{lvl.label}</div>
                    <div className="text-[10px] text-slate-500">{lvl.desc}</div>
                  </div>
                  {educationLevel === lvl.id && (
                    <div className="w-4 h-4 rounded-md bg-blue-600 text-white flex items-center justify-center">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                  )}
                </button>
              ))}
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <button onClick={() => setStep(1)} className="text-slate-500 hover:text-slate-800 font-medium">
                Wstecz
              </button>
              <button
                onClick={() => setStep(3)}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold shadow-2xs transition cursor-pointer"
              >
                Dalej
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Mentor Style & Sensitivity */}
        {step === 3 && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-blue-600">
              <Sparkles className="w-5 h-5" />
              <span className="text-xs font-bold uppercase tracking-wider">Krok 3 z 3</span>
            </div>
            <h2 className="text-lg font-bold text-slate-900">Styl mentora i czułość Live AI</h2>

            <div className="space-y-3 pt-1">
              <div>
                <label className="text-xs font-bold text-slate-700 mb-1.5 block">Styl Mentora AI:</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { id: 'socratic', label: '🦉 Sokratejski', desc: 'Naprowadza pytaniami' },
                    { id: 'practical', label: '🛠️ Praktyczny', desc: 'Wskazuje błąd i wzór' },
                    { id: 'subtle', label: '🎯 Dyskretny', desc: 'Tylko krytyczne błędy' },
                  ].map((s) => (
                    <button
                      key={s.id}
                      onClick={() => setTutorStyle(s.id)}
                      className={`p-2.5 rounded-lg border text-center transition ${
                        tutorStyle === s.id
                          ? 'border-blue-600 bg-blue-50/60 font-bold text-blue-900'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <div className="text-xs">{s.label}</div>
                      <div className="text-[9px] text-slate-400">{s.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 mb-1.5 block">Czułość weryfikacji w czasie rzeczywistym:</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'balanced', label: '⚡ Na bieżąco', desc: 'Dymki na canvasie i w Live HUD' },
                    { id: 'hud_only', label: '💡 Tylko Live HUD', desc: 'Dyskretny wskaźnik bez dymków' },
                  ].map((sens) => (
                    <button
                      key={sens.id}
                      onClick={() => setLiveSensitivity(sens.id)}
                      className={`p-2.5 rounded-lg border text-left transition ${
                        liveSensitivity === sens.id
                          ? 'border-blue-600 bg-blue-50/60 font-bold text-blue-900'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <div className="text-xs">{sens.label}</div>
                      <div className="text-[9px] text-slate-400">{sens.desc}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <button onClick={() => setStep(2)} className="text-slate-500 hover:text-slate-800 font-medium">
                Wstecz
              </button>
              <button
                onClick={handleFinish}
                className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold shadow-sm transition cursor-pointer"
              >
                Rozpocznij naukę
                <Sparkles className="w-3.5 h-3.5 text-blue-200" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
