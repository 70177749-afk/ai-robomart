import { useState } from 'react';
import { Bot } from 'lucide-react';
import { resolveAssetUrl } from '../api/client';

export default function ImageWithFallback({
  src,
  alt,
  className = '',
  fallbackLabel = 'RoboMart Asset',
}) {
  const [failed, setFailed] = useState(false);
  const resolvedSrc = resolveAssetUrl(src);

  if (!resolvedSrc || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-navy-800 via-navy-900 to-navy-950 text-cyan-300/80 border border-cyan-500/20 ${className}`}
      >
        <Bot className="w-10 h-10 mb-2 text-cyan-400" />
        <span className="text-xs font-mono tracking-wider uppercase text-slate-400 px-3 text-center">
          {fallbackLabel}
        </span>
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
