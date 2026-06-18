'use client';

import type { ReactNode } from 'react';

// Inline markdown renderer — no extra deps
function renderMarkdown(text: string): ReactNode[] {
  const lines = text.split('\n');
  const nodes: ReactNode[] = [];

  lines.forEach((line, i) => {
    // Bullet
    if (/^[•\-\*] /.test(line)) {
      nodes.push(
        <div key={i} className="flex items-start gap-2 my-0.5">
          <span className="w-1.5 h-1.5 rounded-full bg-violet-400 flex-shrink-0 mt-1.5" />
          <span>{inlineFormat(line.replace(/^[•\-\*] /, ''))}</span>
        </div>
      );
      return;
    }
    // Heading
    if (line.startsWith('### ')) {
      nodes.push(<p key={i} className="font-semibold text-primary text-sm mt-3 mb-1">{inlineFormat(line.slice(4))}</p>);
      return;
    }
    if (line.startsWith('## ')) {
      nodes.push(<p key={i} className="font-bold text-primary mb-1 mt-3">{inlineFormat(line.slice(3))}</p>);
      return;
    }
    // Empty line
    if (!line.trim()) {
      nodes.push(<div key={i} className="h-2" />);
      return;
    }
    // Normal
    nodes.push(<p key={i} className="leading-relaxed">{inlineFormat(line)}</p>);
  });

  return nodes;
}

function inlineFormat(text: string): ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i} className="text-primary font-semibold">{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return <code key={i} className="px-1.5 py-0.5 rounded bg-white/8 font-mono text-xs text-violet-300">{part.slice(1, -1)}</code>;
    }
    if (part.startsWith('*') && part.endsWith('*')) {
      return <em key={i} className="text-secondary">{part.slice(1, -1)}</em>;
    }
    return part;
  });
}

interface MessageBubbleProps {
  role: 'user' | 'assistant';
  content: string;
  streaming?: boolean;
}

export function MessageBubble({ role, content, streaming }: MessageBubbleProps) {
  const isUser = role === 'user';

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}>
      {!isUser && (
        <div className="w-7 h-7 rounded-xl bg-violet-600/20 border border-violet-500/20 flex items-center justify-center flex-shrink-0 mt-1 mr-2.5">
          <div className="w-2 h-2 rounded-full bg-violet-400" />
        </div>
      )}

      <div
        className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm ${
          isUser
            ? 'bg-violet-600/20 border border-violet-500/25 text-violet-100 rounded-tr-sm'
            : 'glass-card border border-white/7 text-secondary rounded-tl-sm'
        }`}
      >
        {isUser ? (
          <p className="leading-relaxed">{content}</p>
        ) : (
          <div className="space-y-0.5">
            {renderMarkdown(content)}
            {streaming && (
              <span className="inline-block w-1.5 h-4 bg-violet-400 rounded-sm animate-pulse ml-0.5" />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
