'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { toast } from 'sonner';
import { MessageBubble } from './MessageBubble';
import { ChatInput } from './ChatInput';
import { getChatMessages } from '@/app/actions/tutor';
import type { ChatMessage, ChatSession } from '@/types';

interface TutorChatProps {
  session: ChatSession;
  documentTitle: string;
}

interface StreamingMessage {
  role: 'assistant';
  content: string;
  streaming: boolean;
}

export function TutorChat({ session, documentTitle }: TutorChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [streaming, setStreaming] = useState<StreamingMessage | null>(null);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [initializing, setInitializing] = useState(true);
  const bottomRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  // Load existing messages
  useEffect(() => {
    getChatMessages(session.id).then(result => {
      if (result.success) setMessages(result.data);
      setInitializing(false);
    });
  }, [session.id]);

  // Auto scroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streaming?.content]);

  const handleSubmit = useCallback(async () => {
    const text = input.trim();
    if (!text || loading) return;

    setInput('');
    setLoading(true);

    // Optimistically add user message
    const tempUserMsg: ChatMessage = {
      id: `temp-${Date.now()}`,
      session_id: session.id,
      user_id: '',
      role: 'user',
      content: text,
      metadata: {},
      created_at: new Date().toISOString(),
    };
    setMessages(prev => [...prev, tempUserMsg]);

    // Start streaming
    setStreaming({ role: 'assistant', content: '', streaming: true });

    abortRef.current = new AbortController();

    try {
      const res = await fetch('/api/tutor/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId: session.id, message: text }),
        signal: abortRef.current.signal,
      });

      if (!res.ok) {
        const errText = await res.text();
        throw new Error(errText || `HTTP ${res.status}`);
      }

      if (!res.body) throw new Error('No response body');

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let full = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        full += chunk;
        setStreaming({ role: 'assistant', content: full, streaming: true });
      }

      // Commit streaming message to history
      const assistantMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        session_id: session.id,
        user_id: '',
        role: 'assistant',
        content: full,
        metadata: {},
        created_at: new Date().toISOString(),
      };
      setMessages(prev => [...prev, assistantMsg]);
      setStreaming(null);
    } catch (err) {
      if ((err as Error).name === 'AbortError') {
        setStreaming(null);
      } else {
        setStreaming(null);
        setMessages(prev => prev.filter(m => m.id !== tempUserMsg.id));
        toast.error(`Tutor error: ${(err as Error).message}`);
      }
    } finally {
      setLoading(false);
      abortRef.current = null;
    }
  }, [input, loading, session.id]);

  // Cleanup on unmount
  useEffect(() => () => { abortRef.current?.abort(); }, []);

  return (
    <div className="flex flex-col h-[calc(100vh-200px)] min-h-[500px] rounded-2xl border border-white/7 overflow-hidden" style={{ background: '#0d0d18' }}>
      {/* Header */}
      <div className="flex items-center gap-3 px-5 py-3.5 border-b border-white/6 flex-shrink-0">
        <div className="w-7 h-7 rounded-xl bg-violet-600/20 flex items-center justify-center">
          <div className="w-2 h-2 rounded-full bg-violet-400" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-medium text-primary">NEXORA Tutor</p>
          <p className="text-xs text-muted truncate">{documentTitle}</p>
        </div>
        <div className="ml-auto flex items-center gap-1.5">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
          <span className="text-xs text-muted">Online</span>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4" data-lenis-prevent>
        {initializing && (
          <div className="flex justify-start mb-4">
            <div className="glass-card border border-white/7 px-4 py-3 rounded-2xl rounded-tl-sm flex gap-1 items-center">
              {[0,1,2].map(i => (
                <div key={i} className="w-1.5 h-1.5 rounded-full bg-muted animate-bounce" style={{ animationDelay: `${i*0.15}s` }} />
              ))}
            </div>
          </div>
        )}

        {!initializing && messages.length === 0 && !streaming && (
          <div className="flex flex-col items-center justify-center h-full text-center gap-4 py-12">
            <div className="w-12 h-12 rounded-2xl bg-violet-600/15 flex items-center justify-center">
              <div className="w-4 h-4 rounded-full bg-violet-400/60" />
            </div>
            <div>
              <p className="text-sm font-medium text-primary">Ask me anything about this document</p>
              <p className="text-xs text-muted mt-1">I've studied it thoroughly and can explain any concept.</p>
            </div>
            <div className="flex flex-wrap gap-2 justify-center max-w-sm">
              {['Summarize the key points', 'Explain the main concept', 'What should I know for an exam?'].map(prompt => (
                <button
                  key={prompt}
                  onClick={() => { setInput(prompt); }}
                  className="text-xs px-3 py-1.5 rounded-lg glass-card border border-white/8 text-secondary hover:text-primary hover:border-white/15 transition-all"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map(msg => (
          <MessageBubble key={msg.id} role={msg.role} content={msg.content} />
        ))}

        {streaming && (
          <MessageBubble role="assistant" content={streaming.content} streaming={streaming.streaming} />
        )}

        {loading && !streaming && (
          <div className="flex justify-start mb-4">
            <div className="w-7 h-7 rounded-xl bg-violet-600/20 border border-violet-500/20 flex items-center justify-center flex-shrink-0 mt-1 mr-2.5">
              <div className="w-2 h-2 rounded-full bg-violet-400" />
            </div>
            <div className="glass-card border border-white/7 px-4 py-3 rounded-2xl rounded-tl-sm flex gap-1 items-center">
              {[0,1,2].map(i => (
                <div key={i} className="w-1.5 h-1.5 rounded-full bg-muted animate-bounce" style={{ animationDelay: `${i*0.15}s` }} />
              ))}
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="px-4 pb-4 pt-2 flex-shrink-0">
        <ChatInput
          value={input}
          onChange={setInput}
          onSubmit={handleSubmit}
          disabled={initializing}
          loading={loading}
        />
        <p className="text-center text-[10px] text-muted mt-2">
          Enter to send · Shift+Enter for new line
        </p>
      </div>
    </div>
  );
}
