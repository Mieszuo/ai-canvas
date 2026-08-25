'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, Send, X, Bot, User, Brain, Lightbulb, Loader2 } from 'lucide-react';
import { KatexRenderer } from './KatexRenderer';
import { reconstructReasoningChain } from '../../lib/ai/explain-work';
import type { StepContext } from '../../lib/types/education';
import type { StudentMemory } from '../../lib/types/memory';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface TutorPanelProps {
  isOpen: boolean;
  onClose: () => void;
  recentSteps?: StepContext[];
  cachedMemories?: StudentMemory[];
  initialContextHint?: string;
}

export const TutorPanel: React.FC<TutorPanelProps> = ({
  isOpen,
  onClose,
  recentSteps = [],
  cachedMemories = [],
  initialContextHint,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        'Cześć! Jestem Twoim Sokratejskim Mentorem AI. Pisz lub rozwiązuj zadania na tablicy, a ja będę Ci towarzyszyć. W czym mogę pomóc?',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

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

  const handleSendMessage = async (textToSend?: string, isExplainAction?: boolean) => {
    const text = (textToSend || input).trim();
    if (!text || isLoading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);

    const assistantMsgId = `ai-${Date.now()}`;
    const initialAssistantMsg: ChatMessage = {
      id: assistantMsgId,
      role: 'assistant',
      content: '',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, initialAssistantMsg]);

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
            recentStep: latestLatex,
            selection: selectionText,
            cachedMemories,
            tutorStyle: 'socratic',
          },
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
        setMessages((prev) =>
          prev.map((m) => (m.id === assistantMsgId ? { ...m, content: accumulatedText } : m))
        );
      }
    } catch {
      // Graceful fallback if no internet or OpenRouter key
      const fallbackReply =
        'Zastanów się: jaki jest Twój główny cel w tym kroku obliczeń? Pamiętaj o kolejności wykonywania działań i redukcji wyrazów podobnych. Co planujesz teraz zrobić?';

      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantMsgId
            ? {
                ...m,
                content:
                  m.content.trim().length > 0 ? m.content : fallbackReply,
              }
            : m
        )
      );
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

  if (!isOpen) return null;

  return (
    <aside className="w-80 md:w-96 h-full bg-white border-l border-slate-200 flex flex-col shadow-2xl z-30 animate-in slide-in-from-right duration-200">
      {/* Header */}
      <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-blue-600 text-white rounded-lg shadow-sm">
            <Bot className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-xs font-bold text-slate-800">Sokratejski Mentor AI</h2>
            <span className="text-[10px] text-slate-500 flex items-center gap-1">
              <Sparkles className="w-2.5 h-2.5 text-blue-500" />
              OpenRouter + Vercel AI SDK
            </span>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200 rounded-lg transition"
          title="Zamknij panel"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Messages List */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-2.5 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
          >
            <div
              className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] shrink-0 ${
                msg.role === 'user'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-700 border border-slate-200'
              }`}
            >
              {msg.role === 'user' ? (
                <User className="w-3.5 h-3.5" />
              ) : (
                <Bot className="w-3.5 h-3.5 text-blue-600" />
              )}
            </div>
            <div
              className={`max-w-[82%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-blue-600 text-white rounded-tr-none'
                  : 'bg-slate-100 text-slate-800 rounded-tl-none border border-slate-200/80'
              }`}
            >
              {msg.content ? (
                <KatexRenderer content={msg.content} />
              ) : (
                <div className="flex items-center gap-1.5 text-slate-400 py-1">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-600" />
                  <span className="text-[11px]">Generuję odpowiedź...</span>
                </div>
              )}
              <span
                className={`block text-[9px] mt-1 ${
                  msg.role === 'user' ? 'text-blue-200' : 'text-slate-400'
                }`}
              >
                {msg.timestamp}
              </span>
            </div>
          </div>
        ))}
        {isLoading && messages[messages.length - 1]?.content && (
          <div className="flex gap-2.5 items-center text-xs text-slate-400">
            <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-600" />
            <span className="text-[11px]">Mentor pisze...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Action Suggestion Pills */}
      <div className="p-2.5 bg-slate-50 border-t border-slate-200/80 flex flex-wrap gap-1.5">
        <button
          onClick={handleExplainMyWork}
          className="flex items-center gap-1 px-2.5 py-1 bg-white hover:bg-blue-50 border border-slate-200 hover:border-blue-200 rounded-full text-[11px] text-slate-700 hover:text-blue-700 transition shadow-2xs font-medium cursor-pointer"
        >
          <Brain className="w-3 h-3 text-purple-600" />
          Co tutaj zrobiłem?
        </button>
        <button
          onClick={() => handleSendMessage('Co powinienem zrobić jako kolejny krok?')}
          className="flex items-center gap-1 px-2.5 py-1 bg-white hover:bg-blue-50 border border-slate-200 hover:border-blue-200 rounded-full text-[11px] text-slate-700 hover:text-blue-700 transition shadow-2xs font-medium cursor-pointer"
        >
          <Lightbulb className="w-3 h-3 text-amber-600" />
          Jaki kolejny krok?
        </button>
      </div>

      {/* Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage();
        }}
        className="p-3 border-t border-slate-200 bg-white flex items-center gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Zadaj pytanie mentorowi..."
          className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1.5 focus:ring-blue-500 transition"
        />
        <button
          type="submit"
          disabled={!input.trim() || isLoading}
          className="p-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white rounded-xl transition shadow-sm cursor-pointer"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </aside>
  );
};
