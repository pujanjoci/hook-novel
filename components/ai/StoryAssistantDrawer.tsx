'use client';

import React, { useState, useRef } from 'react';
import { useProject } from '@/lib/context/ProjectContext';
import { queryStoryDatabaseLocally, AssistantResponse } from '@/lib/ai/storyAssistant';
import { X, Send, Bot, User, ArrowRight } from 'lucide-react';

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  responseObj?: AssistantResponse;
}

function StoryAssistantInner() {
  const { data, setIsAssistantOpen } = useProject();
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'welcome',
      sender: 'assistant',
      text: `Ask anything about "${data.project.title}". Try:\n• "What unresolved mysteries exist?"\n• "Which characters have no defined goals?"\n• "What foreshadowing is still unpaid?"\n• "Summarize current arc"`,
    },
  ]);
  const [input, setInput] = useState('');
  const msgCounterRef = useRef(0);

  const handleSend = (queryText: string) => {
    const q = queryText.trim();
    if (!q) return;

    msgCounterRef.current += 1;
    const userMsg: ChatMessage = {
      id: `usr-${msgCounterRef.current}`,
      sender: 'user',
      text: q,
    };

    const result = queryStoryDatabaseLocally(q, data);
    msgCounterRef.current += 1;
    const aiMsg: ChatMessage = {
      id: `asst-${msgCounterRef.current}`,
      sender: 'assistant',
      text: result.answer,
      responseObj: result,
    };

    setMessages((prev) => [...prev, userMsg, aiMsg]);
    setInput('');
  };

  return (
    <>
      <div
        className="fixed inset-0 z-[105] bg-black/60 backdrop-blur-xs"
        onClick={() => setIsAssistantOpen(false)}
      />
      <div className="fixed inset-y-0 right-0 z-[110] w-full sm:w-96 md:w-[420px] bg-[var(--bg-surface)] border-l border-[var(--border-subtle)] shadow-2xl flex flex-col">
        <div className="px-5 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-[var(--accent-soft)] text-[var(--accent)]">
              <Bot className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[var(--ink-primary)]">Story Assistant</h3>
              <p className="text-[11px] text-[var(--ink-muted)]">Query {data.project.title}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsAssistantOpen(false)}
            className="text-[var(--ink-muted)] hover:text-[var(--ink-primary)] p-1.5 rounded-md hover:bg-[var(--bg-elevated)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex gap-3 ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {m.sender === 'assistant' && (
                <div className="w-6 h-6 rounded-lg bg-[var(--accent-soft)] border border-[var(--accent)]/30 flex items-center justify-center shrink-0 mt-0.5 text-[var(--accent)]">
                  <Bot className="w-3.5 h-3.5" />
                </div>
              )}
              <div
                className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-xs leading-relaxed ${
                  m.sender === 'user'
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)] rounded-br-none font-medium'
                    : 'bg-[var(--bg-canvas)] text-[var(--ink-primary)] border border-[var(--border-subtle)] rounded-bl-none whitespace-pre-wrap'
                }`}
              >
                <div>{m.text}</div>

                {m.responseObj?.suggestedFollowUps && (
                  <div className="mt-3 pt-2.5 border-t border-[var(--border-subtle)] space-y-1">
                    <span className="text-[10px] text-[var(--ink-muted)] font-semibold">
                      Follow-ups
                    </span>
                    <div className="flex flex-col gap-1">
                      {m.responseObj.suggestedFollowUps.map((fu, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleSend(fu)}
                          className="text-left text-[11px] text-[var(--accent)] hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <ArrowRight className="w-3 h-3 shrink-0" />
                          <span>{fu}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              {m.sender === 'user' && (
                <div className="w-6 h-6 rounded-lg bg-[var(--bg-elevated)] flex items-center justify-center shrink-0 mt-0.5 text-[var(--ink-secondary)]">
                  <User className="w-3.5 h-3.5" />
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="px-4 py-2 border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] overflow-x-auto flex gap-1.5">
          {[
            'Unresolved mysteries?',
            'Characters without goals?',
            'Unpaid foreshadowing?',
            'Active arc summary',
          ].map((chip, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleSend(chip)}
              className="text-[11px] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-md px-2.5 py-1 whitespace-nowrap transition-colors cursor-pointer"
            >
              {chip}
            </button>
          ))}
        </div>

        <div className="p-3 border-t border-[var(--border-subtle)]">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend(input);
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about characters, mysteries, arcs..."
              className="flex-1 px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--accent)]"
            />
            <button
              type="submit"
              disabled={!input.trim()}
              className="p-2 bg-[var(--accent)] hover:bg-[var(--accent-hover)] disabled:opacity-40 text-[var(--accent-ink)] rounded-lg transition-colors cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      </div>
    </>
  );
}

export function StoryAssistantDrawer() {
  const { projectId, isAssistantOpen } = useProject();
  if (!isAssistantOpen) return null;
  return <StoryAssistantInner key={projectId} />;
}
