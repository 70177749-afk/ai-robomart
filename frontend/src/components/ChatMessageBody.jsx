import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Copy, Terminal } from 'lucide-react';

function hasUrduScript(text) {
  return /[\u0600-\u06FF]/.test(text || '');
}

function renderInlineFormatting(text) {
  const parts = String(text || '').split(/(`[^`]+`|\*\*[^*]+\*\*|\/(?:student-projects|products)\/\d+)/g);
  return parts.map((part, idx) => {
    if (!part) return null;
    if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 rounded bg-navy-950 border border-cyan-500/25 text-cyan-300 font-mono text-xs"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
      return (
        <strong key={idx} className="font-semibold text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (/^\/(?:student-projects|products)\/\d+$/.test(part)) {
      return (
        <Link
          key={idx}
          to={part}
          className="text-cyan-300 underline decoration-cyan-400/50 hover:text-cyan-200 font-mono text-xs"
        >
          {part}
        </Link>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function CodeBlock({ language, code }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked in restricted browser contexts
    }
  };

  return (
    <div
      dir="ltr"
      className="my-3 rounded-2xl overflow-hidden border border-cyan-500/25 bg-[#030612] text-left"
    >
      <div className="flex items-center justify-between px-3.5 py-2 bg-navy-900/90 border-b border-slate-800 text-[11px] font-mono text-slate-300">
        <span className="flex items-center gap-1.5 text-cyan-300">
          <Terminal className="w-3.5 h-3.5" />
          {language || 'code'}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-navy-800 hover:bg-navy-700 text-slate-200 transition"
        >
          {copied ? (
            <>
              <Check className="w-3 h-3 text-emerald-400" />
              Copied
            </>
          ) : (
            <>
              <Copy className="w-3 h-3" />
              Copy code
            </>
          )}
        </button>
      </div>
      <pre className="p-4 overflow-x-auto text-xs sm:text-[13px] font-mono text-cyan-100 leading-relaxed">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function TextSegment({ text }) {
  const lines = String(text || '').split('\n');
  const isRtl = hasUrduScript(text);

  return (
    <div dir={isRtl ? 'rtl' : 'ltr'} className={`space-y-1.5 ${isRtl ? 'text-right' : 'text-left'}`}>
      {lines.map((line, i) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={i} className="h-1.5" />;

        if (trimmed.startsWith('### ')) {
          return (
            <h4 key={i} className="font-display font-bold text-sm text-cyan-300 pt-1">
              {renderInlineFormatting(trimmed.slice(4))}
            </h4>
          );
        }
        if (trimmed.startsWith('## ')) {
          return (
            <h3 key={i} className="font-display font-bold text-base text-white pt-1.5">
              {renderInlineFormatting(trimmed.slice(3))}
            </h3>
          );
        }
        if (trimmed.startsWith('# ')) {
          return (
            <h2 key={i} className="font-display font-bold text-lg text-white pt-1.5">
              {renderInlineFormatting(trimmed.slice(2))}
            </h2>
          );
        }

        const bulletMatch = trimmed.match(/^[-*•]\s+(.+)$/);
        if (bulletMatch) {
          return (
            <div key={i} className="flex items-start gap-2 text-sm text-slate-200 leading-relaxed">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 mt-2 shrink-0" />
              <span>{renderInlineFormatting(bulletMatch[1])}</span>
            </div>
          );
        }

        const numMatch = trimmed.match(/^(\d+\.)\s+(.+)$/);
        if (numMatch) {
          return (
            <div key={i} className="flex items-start gap-2 text-sm text-slate-200 leading-relaxed">
              <span className="font-mono text-xs text-cyan-300 font-bold mt-0.5 shrink-0">
                {numMatch[1]}
              </span>
              <span>{renderInlineFormatting(numMatch[2])}</span>
            </div>
          );
        }

        return (
          <p key={i} className="text-sm text-slate-200 leading-relaxed">
            {renderInlineFormatting(line)}
          </p>
        );
      })}
    </div>
  );
}

export default function ChatMessageBody({ content }) {
  const segments = [];
  const regex = /```([a-zA-Z0-9_+-]*)\n([\s\S]*?)```/g;
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(content || '')) !== null) {
    if (match.index > lastIndex) {
      segments.push({ type: 'text', value: content.slice(lastIndex, match.index) });
    }
    segments.push({
      type: 'code',
      language: match[1] || 'code',
      value: match[2].replace(/\n$/, ''),
    });
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < (content || '').length) {
    segments.push({ type: 'text', value: content.slice(lastIndex) });
  }

  return (
    <div className="space-y-2">
      {segments.map((seg, idx) =>
        seg.type === 'code' ? (
          <CodeBlock key={idx} language={seg.language} code={seg.value} />
        ) : (
          <TextSegment key={idx} text={seg.value} />
        )
      )}
    </div>
  );
}
