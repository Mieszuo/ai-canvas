'use client';

import React from 'react';
import { Plus, Search, Settings, Sparkles, BookOpen } from 'lucide-react';

export interface DashboardHeaderProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onNewProject: () => void;
  onOpenSettings: () => void;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  searchQuery,
  onSearchChange,
  onNewProject,
  onOpenSettings,
}) => {
  return (
    <header className="border-b border-slate-200/80 bg-white/80 backdrop-blur sticky top-0 z-20 px-6 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
              AI Canvas
              <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-100">
                Live Sentry
              </span>
            </h1>
            <p className="text-xs text-slate-500">Inteligentna tablica edukacyjna</p>
          </div>
        </div>

        {/* Search Bar */}
        <div className="flex-1 max-w-md relative hidden sm:block">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Szukaj projektów, szablonów zadań..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200/80 rounded-2xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition"
          />
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={onOpenSettings}
            className="p-2.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-2xl border border-slate-200 transition"
            title="Ustawienia stylu AI i preferencji"
          >
            <Settings className="w-4 h-4" />
          </button>

          <button
            onClick={onNewProject}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white rounded-2xl text-xs font-bold shadow-md shadow-blue-500/20 transition"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Nowa tablica</span>
          </button>
        </div>
      </div>
    </header>
  );
};
