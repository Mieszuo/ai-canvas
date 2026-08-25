'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Sparkles, MessageSquare, Download, Settings, Target } from 'lucide-react';

export interface CanvasTopBarProps {
  title: string;
  taskGoal?: string;
  onSetTaskGoal?: (goal: string) => void;
  isLiveActive: boolean;
  onToggleLive: () => void;
  isChatOpen: boolean;
  onToggleChat: () => void;
  onExportPng?: () => void;
}

export const CanvasTopBar: React.FC<CanvasTopBarProps> = ({
  title,
  taskGoal,
  isLiveActive,
  onToggleLive,
  isChatOpen,
  onToggleChat,
  onExportPng,
}) => {
  const handleOpenChatForGoal = () => {
    if (!isChatOpen) {
      onToggleChat();
    }
  };

  return (
    <header className="h-14 border-b border-slate-200 bg-white/95 backdrop-blur px-4 flex items-center justify-between z-30 select-none">
      {/* Left section: Back and Title */}
      <div className="flex items-center gap-3">
        <Link
          href="/dashboard"
          className="p-2 hover:bg-slate-100 rounded-lg text-slate-600 transition"
          title="Powrót do panelu tablic"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
            {title}
            <span className="text-[11px] font-normal text-slate-400 border border-slate-200 px-1.5 py-0.5 rounded">
              Matematyka & Nauka
            </span>
          </h1>
        </div>
      </div>

      {/* Center section: Active Task Goal (Clicking smoothly opens/focuses the Chat on the right) */}
      <div className="hidden md:flex items-center">
        <button
          onClick={handleOpenChatForGoal}
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 hover:bg-blue-100/90 border border-blue-200 text-blue-950 text-xs font-semibold transition group cursor-pointer shadow-2xs"
          title="Kliknij, aby omówić lub zmienić cel zadania z Mentorem AI"
        >
          <Target className="w-3.5 h-3.5 text-blue-600 group-hover:scale-110 transition-transform" />
          <span className="truncate max-w-sm">
            {taskGoal ? `Zadanie: ${taskGoal}` : '🎯 Kliknij, aby zadać lub wybrać zadanie w czacie →'}
          </span>
        </button>
      </div>

      {/* Right section: Live AI Switch & Actions */}
      <div className="flex items-center gap-2.5">
        {/* Toggle Live AI Mode */}
        <button
          onClick={onToggleLive}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium transition-all cursor-pointer ${
            isLiveActive
              ? 'bg-emerald-50 border-emerald-300 text-emerald-800 hover:bg-emerald-100 shadow-sm'
              : 'bg-slate-100 border-slate-200 text-slate-500 hover:bg-slate-200'
          }`}
        >
          <span
            className={`w-2 h-2 rounded-full ${
              isLiveActive ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'
            }`}
          />
          <Sparkles className="w-3.5 h-3.5" />
          <span>Live AI: {isLiveActive ? 'Włączone' : 'Wyłączone'}</span>
        </button>

        {onExportPng && (
          <button
            onClick={onExportPng}
            className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition cursor-pointer"
            title="Eksportuj jako PNG"
          >
            <Download className="w-4 h-4" />
          </button>
        )}

        <Link
          href="/settings"
          className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition"
          title="Ustawienia"
        >
          <Settings className="w-4 h-4" />
        </Link>

        {/* Toggle Chat Panel */}
        <button
          onClick={onToggleChat}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
            isChatOpen
              ? 'bg-blue-600 border-blue-600 text-white shadow-sm'
              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5" />
          <span>Mentor AI</span>
        </button>
      </div>
    </header>
  );
};
