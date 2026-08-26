'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  Send,
  X,
  PanelRightClose,
  ChevronRight,
  Bot,
  User,
  Brain,
  Lightbulb,
  Loader2,
  Paperclip,
  Image as ImageIcon,
  Target,
  Edit3,
} from 'lucide-react';
import { KatexRenderer } from './KatexRenderer';
import { reconstructReasoningChain } from '../../lib/ai/explain-work';
import { MODEL_TIERS, type ModelTier } from '../../lib/ai/openrouter-provider';
import { ProjectsRepository } from '../../lib/db/projects-repository';
import type { StepContext } from '../../lib/types/education';
import type { StudentMemory } from '../../lib/types/memory';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  attachedImage?: string;
}

export interface AttachedFile {
  name: string;
  data: string; // Base64 data URL
  type: string;
}

export interface TutorPanelProps {
  isOpen: boolean;
  onClose: () => void;
  projectId?: string;
  taskGoal?: string;
  onSetTaskGoal?: (goal: string) => void;
  recentSteps?: StepContext[];
  cachedMemories?: StudentMemory[];
  initialContextHint?: string;
}

export const TutorPanel: React.FC<TutorPanelProps> = ({
  isOpen,
  onClose,
  projectId,
  taskGoal,
  onSetTaskGoal,
  recentSteps = [],
  cachedMemories = [],
  initialContextHint,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: taskGoal
        ? `Cześć! Pracujemy nad zadaniem: **${taskGoal}**.\nPisz swoje obliczenia na tablicy, a ja będę weryfikować Twój tok rozumowania na bieżąco!`
        : 'Cześć! Jestem Twoim Mentorem AI.\nWpisz treść zadania, nad którym pracujesz (lub załącz zdjęcie ze zbioru zadań), a będę czuwać nad Twoimi krokami na tablicy!',
      timestamp: '',
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedTier, setSelectedTier] = useState<ModelTier>('fast');
  const [attachedFiles, setAttachedFiles] = useState<AttachedFile[]>([]);
  const [isEditingGoal, setIsEditingGoal] = useState(false);
  const [goalInput, setGoalInput] = useState(taskGoal || '');

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Load chat history for this specific board on mount
  useEffect(() => {
    if (typeof window !== 'undefined' && projectId) {
      const savedHistory = localStorage.getItem(`ai_canvas_chat_history_${projectId}`);
      if (savedHistory) {
        try {
          const parsed = JSON.parse(savedHistory);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setMessages(parsed);
          }
        } catch {}
      }
    }
  }, [projectId]);

  // Save chat history for this board on message change
  useEffect(() => {
    if (typeof window !== 'undefined' && projectId && messages.length > 1) {
      localStorage.setItem(`ai_canvas_chat_history_${projectId}`, JSON.stringify(messages));
    }
  }, [messages, projectId]);

  // Listen for real-time board milestone steps from the canvas
  useEffect(() => {
    const handleBoardStep = (event: Event) => {
      const customEvent = event as CustomEvent<{ projectId: string; step: ChatMessage }>;
      if (customEvent.detail && customEvent.detail.projectId === projectId && customEvent.detail.step) {
        setMessages((prev) => {
          if (prev.some((m) => m.id === customEvent.detail.step.id)) return prev;
          return [...prev, customEvent.detail.step];
        });
      }
    };

    window.addEventListener('ai_canvas_board_step', handleBoardStep);
    return () => window.removeEventListener('ai_canvas_board_step', handleBoardStep);
  }, [projectId]);

  useEffect(() => {
    const handleFocus = () => {
      const el = document.getElementById('chat-main-input');
      if (el) {
        el.focus();
      }
    };
    window.addEventListener('ai_canvas_focus_task_input', handleFocus);
    return () => window.removeEventListener('ai_canvas_focus_task_input', handleFocus);
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedTier = localStorage.getItem('ai_canvas_selected_tier') as ModelTier;
      if (savedTier && ['fast', 'medium', 'pro'].includes(savedTier)) {
        setSelectedTier(savedTier);
      }
    }
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSelectTier = (tier: ModelTier) => {
    setSelectedTier(tier);
    if (typeof window !== 'undefined') {
      localStorage.setItem('ai_canvas_selected_tier', tier);
    }
  };

  useEffect(() => {
    if (initialContextHint) {
      setMessages((prev) => [
        ...prev,
        {
          id: `hint-${Date.now()}`,
          role: 'assistant',
          content: `💡 Zauważyłem na tablicy: **${initialContextHint}**\nChcesz to wspólnie omówić?`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    }
  }, [initialContextHint]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target?.result as string;
        if (base64) {
          setAttachedFiles((prev) => [
            ...prev,
            {
              name: file.name,
              data: base64,
              type: file.type,
            },
          ]);
        }
      };
      reader.readAsDataURL(file);
    });

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeAttachedFile = (index: number) => {
    setAttachedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSaveGoal = () => {
    setIsEditingGoal(false);
    if (onSetTaskGoal && goalInput.trim()) {
      onSetTaskGoal(goalInput.trim());
      setMessages((prev) => [
        ...prev,
        {
          id: `goal-set-${Date.now()}`,
          role: 'assistant',
          content: `🎯 Ustawiono cel zadania: **${goalInput.trim()}**.\nMożesz teraz pisać lub szkicować kolejne kroki na tablicy!`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    }
  };

  const handleSendMessage = async (textToSend?: string, isExplainAction?: boolean) => {
    const text = (textToSend || input).trim();
    if ((!text && attachedFiles.length === 0) || isLoading) return;

    const filesToSend = [...attachedFiles];
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: text || (filesToSend.length > 0 ? 'Załączono plik z zadaniem/obliczeniami do analizy.' : ''),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      attachedImage: filesToSend[0]?.data,
    };

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput('');
    setAttachedFiles([]);
    setIsLoading(true);

    // If no task goal is set yet and user typed a problem in chat, adopt it as taskGoal and rename board
    if (!taskGoal && onSetTaskGoal && text.length > 5 && !isExplainAction) {
      const cleaned = text.replace(/^(zadanie:|treść:|zadanie to:|oblicz|rozwiąż)/i, '').trim();
      if (cleaned.length > 3) {
        const goalText = text.length < 65 ? text : text.slice(0, 65) + '...';
        onSetTaskGoal(goalText);
        if (projectId) {
          const repo = new ProjectsRepository();
          repo.getProject(projectId).then((p) => {
            if (p && (p.title === 'Równania i obliczenia' || p.title === 'Nowa tablica' || p.title.startsWith('Bez tytułu'))) {
              const newTitle = cleaned.slice(0, 35).trim();
              repo.saveProject({
                ...p,
                title: newTitle,
              });
            }
          });
        }
      }
    }

    const assistantMsgId = `ai-${Date.now()}`;

    try {
      const customApiKey =
        typeof window !== 'undefined'
          ? localStorage.getItem('ai_canvas_openrouter_key') || undefined
          : undefined;

      const latestLatex =
        recentSteps.length > 0
          ? recentSteps[recentSteps.length - 1].latex || recentSteps[recentSteps.length - 1].textContent
          : '';

      const selectionText = isExplainAction ? recentSteps.map((s) => s.latex || s.textContent).join(' -> ') : '';

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages.map((m) => ({ role: m.role, content: m.content })),
          context: {
            taskGoal,
            recentStep: latestLatex,
            selection: selectionText,
            cachedMemories,
            tutorStyle: 'socratic',
          },
          modelTier: selectedTier,
          files: filesToSend,
          customApiKey,
        }),
      });

      if (!res.ok || !res.body) {
        throw new Error('Chat stream response failed');
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let accumulatedText = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        accumulatedText += chunk;
        setMessages((prev) => {
          const exists = prev.some((m) => m.id === assistantMsgId);
          if (!exists) {
            return [
              ...prev,
              {
                id: assistantMsgId,
                role: 'assistant',
                content: accumulatedText,
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              },
            ];
          }
          return prev.map((m) =>
            m.id === assistantMsgId ? { ...m, content: accumulatedText } : m
          );
        });
      }
    } catch {
      const fallbackReply =
        'Zastanów się: jaki jest Twój główny cel w tym kroku obliczeń? Pamiętaj o kolejności wykonywania działań i redukcji wyrazów podobnych. Co planujesz teraz zrobić?';

      setMessages((prev) => {
        const exists = prev.some((m) => m.id === assistantMsgId);
        if (!exists) {
          return [
            ...prev,
            {
              id: assistantMsgId,
              role: 'assistant',
              content: fallbackReply,
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            },
          ];
        }
        return prev.map((m) =>
          m.id === assistantMsgId
            ? {
                ...m,
                content: m.content.trim().length > 0 ? m.content : fallbackReply,
              }
            : m
        );
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleExplainMyWork = () => {
    if (recentSteps.length === 0) {
      handleSendMessage('Co tutaj zrobiłem na tablicy?');
      return;
    }

    const reasoning = reconstructReasoningChain(recentSteps);
    handleSendMessage(`Co tutaj zrobiłem? Przeanalizuj moje kroki: ${reasoning.join(' -> ')}`, true);
  };

  return (
    <aside
      className={`w-80 md:w-96 h-full bg-white border-l border-slate-200 flex flex-col shadow-2xl z-30 shrink-0 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        isOpen
          ? 'translate-x-0 opacity-100'
          : 'translate-x-full opacity-0 pointer-events-none -mr-80 md:-mr-96'
      }`}
    >
      {/* 1. Header (Pixel-perfect alignment with CanvasTopBar h-14) */}
      <div className="h-14 px-4 border-b border-slate-200 bg-white flex items-center justify-between shrink-0 select-none">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 bg-blue-600 text-white rounded-lg shadow-2xs">
            <Bot className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-xs font-bold text-slate-800">Sokratejski Mentor AI</h2>
            <span className="text-[10px] text-slate-400 flex items-center gap-1">
              <Sparkles className="w-2.5 h-2.5 text-blue-500" />
              Wspólny kontekst z Live Canvas
            </span>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-all duration-150 cursor-pointer hover:scale-105 active:scale-95"
          title="Schowaj panel czatu"
        >
          <PanelRightClose className="w-4 h-4 text-slate-600" />
        </button>
      </div>

      {/* Active Task Goal Sub-header when goal is set */}
      {taskGoal && (
        <div className="px-4 py-2 bg-blue-50/70 border-b border-blue-100 flex items-center justify-between text-xs animate-in fade-in shrink-0">
          <div className="flex items-center gap-1.5 truncate">
            <Target className="w-3.5 h-3.5 text-blue-600 shrink-0" />
            <span className="truncate text-[11px] font-semibold text-blue-950">
              Zadanie: {taskGoal}
            </span>
          </div>
          {onSetTaskGoal && (
            <button
              onClick={() => onSetTaskGoal('')}
              className="p-1 text-slate-400 hover:text-slate-600 hover:bg-blue-100 rounded-md transition cursor-pointer hover:scale-105 active:scale-95"
              title="Wyczyść cel zadania"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      )}

      {/* 2. Messages List */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4">
        {messages
          .filter((msg) => Boolean(msg.content && msg.content.trim().length > 0) || Boolean(msg.attachedImage))
          .map((msg, idx) => {
            const isLatestAssistant =
              msg.role === 'assistant' && idx === messages.length - 1 && !isLoading;
            const isBoardEvent = msg.content?.includes('📐 **Zapisano na tablicy:**');

            return (
              <div
                key={msg.id}
                className={`flex items-start gap-2.5 w-full animate-in fade-in-0 slide-in-from-bottom-2 duration-300 ease-out ${
                  msg.role === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                {msg.role === 'assistant' && (
                  <div className="relative flex items-center justify-center shrink-0 mt-0.5">
                    {isLatestAssistant && (
                      <span className="absolute -inset-1 rounded-full bg-blue-500/25 animate-radar-pulse" />
                    )}
                    <div className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center text-[10px] shadow-2xs relative z-10">
                      <Bot className="w-3.5 h-3.5" />
                    </div>
                  </div>
                )}

                <div
                  className={`max-w-[88%] px-3.5 py-2.5 rounded-xl text-xs leading-relaxed space-y-2 transition-all duration-300 ${
                    msg.role === 'user'
                      ? 'bg-blue-600 text-white rounded-tr-xs ml-auto shadow-2xs'
                      : isBoardEvent
                      ? 'bg-gradient-to-br from-blue-50/95 to-indigo-50/80 border-l-4 border-l-blue-600 border border-blue-200/80 text-slate-800 rounded-tl-xs shadow-2xs'
                      : isLatestAssistant
                      ? 'bg-white text-slate-800 rounded-tl-xs border border-blue-300/80 shadow-md ring-2 ring-blue-400/20 animate-beam-glow'
                      : 'bg-slate-100/90 text-slate-800 rounded-tl-xs border border-slate-200/80 shadow-2xs'
                  }`}
                >
                  {/* Attached image preview in chat bubble */}
                  {msg.attachedImage && (
                    <div className="rounded-lg overflow-hidden border border-white/20 max-h-56 mb-2">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={msg.attachedImage}
                        alt="Załączony plik"
                        className="w-full h-auto object-contain bg-black/20"
                      />
                    </div>
                  )}

                  {msg.content && (
                    <KatexRenderer
                      content={msg.content}
                      className={msg.role === 'user' ? 'text-white' : 'text-slate-800'}
                    />
                  )}
                  {msg.timestamp && (
                    <span
                      suppressHydrationWarning
                      className={`block text-[9px] mt-1 text-right ${
                        msg.role === 'user' ? 'text-blue-200' : 'text-slate-400'
                      }`}
                    >
                      {msg.timestamp}
                    </span>
                  )}
                </div>
              </div>
            );
          })}

        {/* Beam-Inspired Thinking State Capsule */}
        {isLoading && (
          <div className="flex items-start gap-2.5 w-full animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div className="relative flex items-center justify-center shrink-0 mt-1">
              <span className="absolute -inset-1.5 rounded-full bg-blue-500/30 animate-ping opacity-75" />
              <div className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-md relative z-10">
                <Bot className="w-3.5 h-3.5" />
              </div>
            </div>

            <div className="px-3.5 py-2.5 rounded-xl rounded-tl-xs bg-gradient-to-r from-blue-500/10 via-indigo-500/15 to-purple-500/10 border border-blue-400/30 text-xs shadow-sm space-y-1.5 animate-beam-glow">
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-bounce [animation-delay:-0.3s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 animate-bounce [animation-delay:-0.15s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-600 animate-bounce" />
                </div>
                <span className="font-semibold text-[11px] bg-clip-text text-transparent bg-gradient-to-r from-blue-700 via-indigo-700 to-purple-700 animate-beam-shimmer">
                  Mentor AI analizuje Twoje obliczenia...
                </span>
              </div>
              <p className="text-[10px] text-slate-500">
                Weryfikacja równoważności algebraicznej i kontekstu zadania
              </p>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* 3. Quick Action Suggestion Pills */}
      <div className="p-2.5 bg-slate-50 border-t border-slate-200/80 flex flex-wrap gap-1.5">
        <button
          onClick={handleExplainMyWork}
          className="flex items-center gap-1 px-2.5 py-1 bg-white hover:bg-blue-50 border border-slate-200 hover:border-blue-200 rounded-full text-[11px] text-slate-700 hover:text-blue-700 transition shadow-2xs font-medium cursor-pointer"
        >
          <Brain className="w-3 h-3 text-purple-600" />
          Co tutaj zrobiłem?
        </button>
        <button
          onClick={() => handleSendMessage('Co powinienem zrobić jako kolejny krok w tym zadaniu?')}
          className="flex items-center gap-1 px-2.5 py-1 bg-white hover:bg-blue-50 border border-slate-200 hover:border-blue-200 rounded-full text-[11px] text-slate-700 hover:text-blue-700 transition shadow-2xs font-medium cursor-pointer"
        >
          <Lightbulb className="w-3 h-3 text-amber-600" />
          Jaki kolejny krok?
        </button>
      </div>

      {/* 4. Attached Image Thumbnail Preview Strip */}
      {attachedFiles.length > 0 && (
        <div className="p-3 bg-blue-50/70 border-t border-blue-200/80 flex items-center gap-3 overflow-x-auto">
          {attachedFiles.map((file, idx) => (
            <div
              key={idx}
              className="relative group rounded-xl overflow-hidden border border-blue-300 shadow-sm bg-white shrink-0 flex items-center"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={file.data}
                alt={file.name}
                className="w-14 h-14 object-cover rounded-xl"
              />
              <div className="px-2 max-w-28 text-left">
                <p className="text-[11px] font-bold text-slate-800 truncate">{file.name}</p>
                <span className="text-[9px] text-blue-600 font-semibold">Podgląd zadania</span>
              </div>
              <button
                type="button"
                onClick={() => removeAttachedFile(idx)}
                className="absolute top-1 right-1 p-1 bg-slate-900/80 hover:bg-red-600 text-white rounded-full transition shadow-xs cursor-pointer"
                title="Usuń zdjęcie"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* 5. Input Box & Bottom Toolbar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage();
        }}
        className="p-3 border-t border-slate-200 bg-white space-y-2"
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileUpload}
          accept="image/*"
          className="hidden"
        />

        {/* Text Input */}
        <input
          id="chat-main-input"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={taskGoal ? "Napisz do Mentora AI..." : "Wpisz treść zadania lub załącz zdjęcie..."}
          className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1.5 focus:ring-blue-500 transition"
        />

        {/* Toolbar under text field: Model Selector & Attach & Send */}
        <div className="flex items-center justify-between gap-2 pt-0.5">
          {/* Left: Model Tier Selector & Attachment */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg border border-slate-200 transition cursor-pointer"
              title="Załącz zdjęcie zadania ze zbioru lub notatek"
            >
              <Paperclip className="w-3.5 h-3.5" />
            </button>

            {/* Model Tier Selector */}
            <div className="flex p-0.5 bg-slate-100 rounded-lg text-[10px] font-semibold text-slate-600 border border-slate-200">
              {(['fast', 'medium', 'pro'] as ModelTier[]).map((tier) => (
                <button
                  key={tier}
                  type="button"
                  onClick={() => handleSelectTier(tier)}
                  className={`py-0.5 px-2 rounded-md transition cursor-pointer ${
                    selectedTier === tier
                      ? 'bg-white text-blue-700 shadow-2xs font-bold'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                  title={MODEL_TIERS[tier].description}
                >
                  {tier === 'fast' && '⚡ Szybki'}
                  {tier === 'medium' && '⚖️ Medium'}
                  {tier === 'pro' && '🧠 Pro'}
                </button>
              ))}
            </div>
          </div>

          {/* Right: Send Button */}
          <button
            type="submit"
            disabled={(!input.trim() && attachedFiles.length === 0) || isLoading}
            className="flex items-center gap-1 px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white rounded-xl text-xs font-bold transition shadow-sm cursor-pointer"
          >
            <span>Wyślij</span>
            <Send className="w-3 h-3" />
          </button>
        </div>
      </form>
    </aside>
  );
};
