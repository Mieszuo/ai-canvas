'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Sparkles, MessageSquare, Download, Settings, Target, Edit2, Check } from 'lucide-react';

export interface CanvasTopBarProps {
  title: string;
  onRenameTitle?: (newTitle: string) => void;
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
  onRenameTitle,
  taskGoal,
  isLiveActive,
  onToggleLive,
  isChatOpen,
  onToggleChat,
  onExportPng,
}) => {
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleInput, setTitleInput] = useState(title);

  const handleOpenChatForGoal = () => {
    if (!isChatOpen) {
      onToggleChat();
    }
    if (typeof window !== 'undefined') {
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent('ai_canvas_focus_task_input'));
      }, 100);
    }
  };

  const handleSaveTitle = () => {
    setIsEditingTitle(false);
    if (onRenameTitle && titleInput.trim()) {
      onRenameTitle(titleInput.trim());
    }
  };

  return (
    <header className="h-14 border-b border-slate-200 bg-white/95 backdrop-blur px-4 flex items-center justify-between z-30 select-none">
      {/* Left section: Back and Editable Title */}
      <div className="flex items-center gap-3">
        <Link
          href="/dashboard"
          className="p-2 hover:bg-slate-100 rounded-lg text-slate-600 transition"
          title="Powrót do panelu tablic"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          {isEditingTitle ? (
            <div className="flex items-center gap-1.5">
              <input
                type="text"
                autoFocus
                value={titleInput}
                onChange={(e) => setTitleInput(e.target.value)}
                onBlur={handleSaveTitle}
                onKeyDown={(e) => e.key === 'Enter' && handleSaveTitle()}
                className="text-xs font-bold px-2 py-1 border border-blue-400 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-800"
              />
              <button
                onClick={handleSaveTitle}
                className="p-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                <Check className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 group">
              <h1
                onClick={() => {
                  setTitleInput(title);
                  setIsEditingTitle(true);
                }}
                className="text-sm font-semibold text-slate-800 hover:text-blue-600 cursor-pointer flex items-center gap-1.5 transition"
                title="Kliknij, aby zmienić nazwę tablicy"
              >
                <span>{title}</span>
                <Edit2 className="w-3 h-3 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity" />
              </h1>
              <span className="text-[11px] font-normal text-slate-400 border border-slate-200 px-1.5 py-0.5 rounded">
                Matematyka & Nauka
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Center section: Active Task Goal Button -> Directly opens Chat */}
      <div className="hidden md:flex items-center">
        <button
          onClick={handleOpenChatForGoal}
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-100/90 hover:bg-blue-50 border border-slate-200 hover:border-blue-300 text-slate-700 hover:text-blue-700 text-xs font-semibold transition group cursor-pointer shadow-2xs"
          title="Kliknij, aby podać treść zadania lub załączyć zdjęcie w czacie z Mentorem AI"
        >
          <Target className="w-3.5 h-3.5 text-blue-600 group-hover:scale-110 transition-transform" />
          <span className="truncate max-w-sm">
            {taskGoal ? `Zadanie: ${taskGoal}` : '🎯 Podaj treść zadania w czacie →'}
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
