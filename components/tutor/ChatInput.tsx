'use client';

import { useRef, KeyboardEvent } from 'react';
import { Send, Loader2 } from 'lucide-react';

interface ChatInputProps {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  disabled: boolean;
  loading: boolean;
  placeholder?: string;
}

export function ChatInput({ value, onChange, onSubmit, disabled, loading, placeholder }: ChatInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!disabled && value.trim()) onSubmit();
    }
  };

  const handleInput = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  };

  return (
    <div className="flex items-end gap-2 p-3 glass-card border border-white/8 rounded-2xl">
      <textarea
        ref={textareaRef}
        value={value}
        onChange={e => { onChange(e.target.value); handleInput(); }}
        onKeyDown={handleKeyDown}
        placeholder={placeholder ?? 'Ask a question about this document...'}
        disabled={disabled}
        rows={1}
        className="flex-1 bg-transparent text-sm text-secondary placeholder-muted outline-none resize-none leading-relaxed min-h-[22px]"
        style={{ maxHeight: '160px' }}
      />
      <button
        onClick={onSubmit}
        disabled={disabled || !value.trim() || loading}
        className="w-8 h-8 rounded-xl bg-violet-600 flex items-center justify-center flex-shrink-0 hover:bg-violet-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
      >
        {loading
          ? <Loader2 size={14} className="text-white animate-spin" />
          : <Send size={14} className="text-white" />
        }
      </button>
    </div>
  );
}
