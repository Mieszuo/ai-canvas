'use client';

import React, { useState, useEffect } from 'react';
import { Settings, Sparkles, Layers, LogOut, Check, X, User } from 'lucide-react';
import { createClient } from '../../lib/db/supabase-browser';
import { ProfilesRepository } from '../../lib/db/profiles-repository';

export interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [educationLevel, setEducationLevel] = useState('secondary_basic');
  const [tutorStyle, setTutorStyle] = useState('socratic');
  const [liveSensitivity, setLiveSensitivity] = useState('balanced');
  const [savedSuccess, setSavedSuccess] = useState(false);

  const supabase = createClient();
  const profilesRepo = new ProfilesRepository();

  useEffect(() => {
    if (!isOpen) return;

    // Load current session
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        setUserEmail(data.user.email || null);
        profilesRepo.getProfile(data.user.id).then((profile) => {
          if (profile) {
            setEducationLevel(profile.educationLevel);
            setTutorStyle(profile.tutorStyle);
            setLiveSensitivity(profile.liveSensitivity);
          }
        });
      } else {
        setUserEmail(null);
        // Load from local storage
        if (typeof window !== 'undefined') {
          const raw = localStorage.getItem('ai_canvas_onboarding');
          if (raw) {
            try {
              const parsed = JSON.parse(raw);
              if (parsed.educationLevel) setEducationLevel(parsed.educationLevel);
              if (parsed.tutorStyle) setTutorStyle(parsed.tutorStyle);
              if (parsed.liveSensitivity) setLiveSensitivity(parsed.liveSensitivity);
            } catch {
              // Ignored
            }
          }
        }
      }
    });
  }, [isOpen]);

  const handleSave = async () => {
    const { data } = await supabase.auth.getUser();

    if (data.user) {
      await profilesRepo.updateProfile(data.user.id, {
        educationLevel: educationLevel as any,
        tutorStyle: tutorStyle as any,
        liveSensitivity: liveSensitivity as any,
      });
    }

    if (typeof window !== 'undefined') {
      localStorage.setItem(
        'ai_canvas_onboarding',
        JSON.stringify({
          educationLevel,
          tutorStyle,
          liveSensitivity,
          subjects: ['math'],
        })
      );
    }

    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 800);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    if (typeof window !== 'undefined') {
      localStorage.removeItem('ai_canvas_guest_mode');
    }
    window.location.reload();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 flex flex-col relative animate-in zoom-in-95 duration-200 space-y-5">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-100 transition"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-2.5 text-slate-900">
          <div className="p-2 bg-slate-100 rounded-xl">
            <Settings className="w-5 h-5 text-slate-700" />
          </div>
          <div>
            <h2 className="text-base font-bold">Ustawienia profilu i AI</h2>
            <p className="text-xs text-slate-500">
              {userEmail ? `Zalogowany: ${userEmail}` : 'Tryb Gościa'}
            </p>
          </div>
        </div>

        {/* Settings options */}
        <div className="space-y-4">
          {/* Education Level */}
          <div>
            <label className="text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-blue-600" />
              Poziom zaawansowania:
            </label>
            <select
              value={educationLevel}
              onChange={(e) => setEducationLevel(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
            >
              <option value="primary">Szkoła podstawowa</option>
              <option value="secondary_basic">Szkoła średnia (podstawowa)</option>
              <option value="secondary_extended">Szkoła średnia (rozszerzona)</option>
              <option value="higher">Studia / Akademicki</option>
            </select>
          </div>

          {/* Tutor Style */}
          <div>
            <label className="text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-blue-600" />
              Styl Sokratejskiego Mentora AI:
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { id: 'socratic', label: '🦉 Sokratejski' },
                { id: 'practical', label: '🛠️ Praktyczny' },
                { id: 'subtle', label: '🎯 Dyskretny' },
              ].map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setTutorStyle(s.id)}
                  className={`p-2 rounded-xl border text-center text-xs font-medium transition ${
                    tutorStyle === s.id
                      ? 'border-blue-600 bg-blue-50 text-blue-900 font-bold'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Live AI Sensitivity */}
          <div>
            <label className="text-xs font-bold text-slate-700 mb-1.5 block">
              Czułość weryfikacji w czasie rzeczywistym:
            </label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'balanced', label: '⚡ Na bieżąco (Canvas)' },
                { id: 'hud_only', label: '💡 Dyskretnie (Tylko HUD)' },
              ].map((sens) => (
                <button
                  key={sens.id}
                  type="button"
                  onClick={() => setLiveSensitivity(sens.id)}
                  className={`p-2 rounded-xl border text-center text-xs font-medium transition ${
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
        </div>

        {/* Action Buttons */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
          {userEmail ? (
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 rounded-xl transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              Wyloguj
            </button>
          ) : (
            <a
              href="/login"
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-blue-600 hover:bg-blue-50 rounded-xl transition"
            >
              <User className="w-3.5 h-3.5" />
              Zaloguj się
            </a>
          )}

          <button
            onClick={handleSave}
            className="flex items-center gap-1.5 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white rounded-xl text-xs font-bold shadow-md transition cursor-pointer"
          >
            {savedSuccess ? <Check className="w-4 h-4" /> : null}
            <span>{savedSuccess ? 'Zapisano!' : 'Zapisz zmiany'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
