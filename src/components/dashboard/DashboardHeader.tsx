'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Plus, Search, Settings, Sparkles, User, LogIn, LogOut } from 'lucide-react';
import { createClient } from '@/lib/db/supabase-browser';

export interface DashboardHeaderProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onNewProject: () => void;
  onOpenSettings?: () => void;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  searchQuery,
  onSearchChange,
  onNewProject,
}) => {
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [userName, setUserName] = useState<string | null>(null);

  const supabase = createClient();

  useEffect(() => {
    // Non-blocking safe check for user session
    const checkUser = async () => {
      try {
        const timeoutPromise = new Promise<{ data: { user: null } }>((resolve) =>
          setTimeout(() => resolve({ data: { user: null } }), 500)
        );
        const authPromise = supabase.auth.getUser().catch(() => ({ data: { user: null } }));
        const res = (await Promise.race([authPromise, timeoutPromise])) as any;

        if (res?.data?.user) {
          const user = res.data.user;
          setUserEmail(user.email || null);
          setUserName(user.user_metadata?.full_name || user.email?.split('@')[0] || 'Uczeń');
        }
      } catch {
        // Ignored in guest mode
      }
    };

    checkUser();
  }, [supabase.auth]);

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
    } catch {
      // Ignored
    }
    if (typeof window !== 'undefined') {
      localStorage.removeItem('ai_canvas_guest_mode');
    }
    window.location.reload();
  };

  return (
    <header className="border-b border-slate-200/80 bg-white/80 backdrop-blur sticky top-0 z-20 px-6 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-2xl bg-blue-600 group-hover:bg-blue-700 flex items-center justify-center text-white shadow-md shadow-blue-500/20 transition">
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
        </Link>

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

        {/* Actions & Auth */}
        <div className="flex items-center gap-2.5">
          {/* User Auth Status / Login Button */}
          {userEmail ? (
            <div className="flex items-center gap-2 pr-1">
              <Link
                href="/settings"
                className="flex items-center gap-2 p-1.5 pr-3 hover:bg-slate-100 rounded-2xl border border-slate-200 transition text-xs font-semibold text-slate-700"
                title="Przejdź do profilu"
              >
                <div className="w-7 h-7 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-[11px]">
                  {userName ? userName.charAt(0).toUpperCase() : 'U'}
                </div>
                <span className="max-w-28 truncate hidden md:inline">{userName}</span>
              </Link>
            </div>
          ) : (
            <Link
              href="/login"
              className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-slate-700 hover:text-blue-600 hover:bg-blue-50 rounded-2xl border border-slate-200 transition"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Zaloguj się</span>
            </Link>
          )}

          {/* Settings icon */}
          <Link
            href="/settings"
            className="p-2.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-2xl border border-slate-200 transition"
            title="Ustawienia"
          >
            <Settings className="w-4 h-4" />
          </Link>

          {/* New Project CTA */}
          <button
            onClick={onNewProject}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white rounded-2xl text-xs font-bold shadow-md shadow-blue-500/20 transition cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Nowa tablica</span>
          </button>
        </div>
      </div>
    </header>
  );
};
