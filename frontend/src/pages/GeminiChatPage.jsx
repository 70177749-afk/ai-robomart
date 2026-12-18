import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bot,
  Send,
  Plus,
  Copy,
  Check,
  Sparkles,
  Trash2,
  MessageSquare,
  AlertTriangle,
  Cpu,
  Package,
  RefreshCw,
  Languages,
} from 'lucide-react';
import { api } from '../api/client';
import { formatPKR } from '../utils/format';
import ChatMessageBody from '../components/ChatMessageBody';

const STORAGE_KEY = 'robomart_gemini_chats_v1';

const STARTER_PROMPTS = [
  {
    lang: 'English',
    prompt: 'Compare ESP32 vs Arduino Uno for a Robotic Arm project and suggest parts from RoboMart.',
  },
  {
    lang: 'Roman Urdu',
    prompt: 'Mujhe PKR 10,000 ke andar aik Line Following Robot banana hai, components aur code guide kar dein.',
  },
  {
    lang: 'اردو',
    prompt: 'مجھے بتائیں کہ الٹراسونک سینسر (HC-SR04) Arduino کے ساتھ کیسے کام کرتا ہے اور اس کا کوڈ دیں؟',
  },
  {
    lang: 'AI & Study',
    prompt: 'Explain PID control vs A* path planning in robotics with a short Python example.',
  },
];

function createEmptySession() {
  return {
    id: `chat-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title: 'New Robotics Chat',
    previousInteractionId: null,
    messages: [],
    updatedAt: Date.now(),
  };
}

export default function GeminiChatPage() {
  const [sessions, setSessions] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      if (Array.isArray(saved) && saved.length > 0) return saved;
    } catch {
      // Ignore storage error
    }
    return [createEmptySession()];
  });

  const [activeId, setActiveId] = useState(() => sessions[0]?.id);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [copiedId, setCopiedId] = useState('');
  const [status, setStatus] = useState(null);
  const [provider, setProvider] = useState('groq');

  const bottomRef = useRef(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions.slice(0, 20)));
  }, [sessions]);

  useEffect(() => {
    api
      .getGeminiStatus()
      .then((s) => {
        setStatus(s);
        if (s?.provider) setProvider(s.provider);
      })
      .catch(() => {});
  }, []);

  const activeSession =
    sessions.find((s) => s.id === activeId) || sessions[0] || createEmptySession();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeSession.messages.length, sending]);

  const handleNewChat = () => {
    const fresh = createEmptySession();
    setSessions((prev) => [fresh, ...prev]);
    setActiveId(fresh.id);
    setErrorMsg('');
    setInput('');
  };

  const handleDeleteSession = (sessionId, e) => {
    e.stopPropagation();
    setSessions((prev) => {
      const remaining = prev.filter((s) => s.id !== sessionId);
      if (remaining.length === 0) {
        const fresh = createEmptySession();
        setActiveId(fresh.id);
        return [fresh];
      }
      if (activeId === sessionId) {
        setActiveId(remaining[0].id);
      }
      return remaining;
    });
  };

  const handleCopyAnswer = async (msgId, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(msgId);
      setTimeout(() => setCopiedId(''), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  const sendMessage = async (textToSend) => {
    const trimmed = (textToSend ?? input).trim();
    if (!trimmed || sending) return;

    setErrorMsg('');
    const currentSessionId = activeSession.id;
    const priorHistory = activeSession.messages.map((m) => ({
      role: m.role,
      content: m.content,
    }));
    const prevInteractionId = activeSession.previousInteractionId;

    const userMsg = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
    };

    setSessions((prev) =>
      prev.map((s) => {
        if (s.id !== currentSessionId) return s;
        const nextTitle =
          s.messages.length === 0 ? trimmed.slice(0, 38) + (trimmed.length > 38 ? '...' : '') : s.title;
        return {
          ...s,
          title: nextTitle,
          messages: [...s.messages, userMsg],
          updatedAt: Date.now(),
        };
      })
    );

    if (textToSend === undefined) setInput('');
    setSending(true);

    try {
      const res = await api.sendGeminiChat({
        message: trimmed,
        history: priorHistory,
        previous_interaction_id: provider === 'gemini' ? prevInteractionId : null,
        provider,
      });

      const botMsg = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: res.reply,
        provider: res.provider || provider,
        model: res.model,
        usage: res.usage,
        recommendedProjects: res.recommended_projects || [],
        recommendedProducts: res.recommended_products || [],
      };

      setSessions((prev) =>
        prev.map((s) =>
          s.id === currentSessionId
            ? {
                ...s,
                previousInteractionId: res.interaction_id || s.previousInteractionId,
                messages: [...s.messages, botMsg],
                updatedAt: Date.now(),
              }
            : s
        )
      );
      setStatus((prev) => (prev ? { ...prev, configured: true } : prev));
    } catch (err) {
      setErrorMsg(err.message || 'Unable to get response from AI Mentor API.');
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 min-h-[76vh]">
        {/* Left Sidebar: Sessions & Status */}
        <aside className="lg:col-span-3 glass-panel rounded-3xl p-4 flex flex-col border border-cyan-500/20">
          <button
            type="button"
            onClick={handleNewChat}
            className="w-full py-2.5 px-4 rounded-xl cyber-btn-primary text-sm flex items-center justify-center gap-2 mb-4"
          >
            <Plus className="w-4 h-4" />
            New Chat
          </button>

          {/* Live AI Provider Connection Badge */}
          {(() => {
            const activeInfo = status?.providers?.[provider];
            const isConfigured = activeInfo ? activeInfo.configured : Boolean(status?.configured);
            const activeModel =
              activeInfo?.model || (provider === 'groq' ? 'qwen/qwen3.8-27b' : 'gemini-3.8-flash');
            return (
              <div className="rounded-2xl bg-navy-950/90 border border-slate-800 p-3.5 mb-4 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono text-slate-400">PROVIDER</span>
                  <span
                    className={`inline-flex items-center gap-1.5 font-mono text-[11px] px-2 py-0.5 rounded-full border ${
                      isConfigured
                        ? 'bg-emerald-500/15 border-emerald-400/35 text-emerald-300'
                        : 'bg-amber-500/15 border-amber-400/35 text-amber-300'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isConfigured ? 'bg-emerald-400' : 'bg-amber-400'
                      }`}
                    />
                    {isConfigured ? 'Connected' : 'API Key Needed'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { id: 'groq', label: 'Groq (Default)' },
                    { id: 'gemini', label: 'Gemini' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setProvider(opt.id);
                        setErrorMsg('');
                      }}
                      className={`py-1 px-2 rounded-lg text-[11px] font-semibold border transition ${
                        provider === opt.id
                          ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                          : 'bg-navy-900 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <div className="text-xs font-mono text-cyan-300 truncate">{activeModel}</div>
                {status && (
                  <div className="text-[11px] text-slate-400">
                    Grounded on {status.projects_indexed} projects &amp; {status.products_indexed} products
                  </div>
                )}
              </div>
            );
          })()}

          {/* Language Badges */}
          <div className="flex items-center gap-1.5 flex-wrap mb-4 px-1">
            <Languages className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
            {['English', 'اردو', 'Roman Urdu'].map((lang) => (
              <span
                key={lang}
                className="px-2 py-0.5 rounded-md bg-navy-900 border border-slate-700 text-[10px] text-slate-300"
              >
                {lang}
              </span>
            ))}
          </div>

          {/* Conversation History */}
          <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-2 px-1">
            Conversations ({sessions.length})
          </div>
          <div className="flex-1 space-y-1.5 overflow-y-auto max-h-[42vh] pr-1">
            {sessions.map((sess) => {
              const isActive = sess.id === activeSession.id;
              return (
                <div
                  key={sess.id}
                  onClick={() => {
                    setActiveId(sess.id);
                    setErrorMsg('');
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') setActiveId(sess.id);
                  }}
                  className={`group flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs cursor-pointer border transition ${
                    isActive
                      ? 'bg-cyan-500/15 border-cyan-400/50 text-white'
                      : 'bg-navy-950/60 border-transparent text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <MessageSquare className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                    <span className="truncate">{sess.title}</span>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => handleDeleteSession(sess.id, e)}
                    title="Delete chat"
                    className="opacity-60 hover:opacity-100 text-slate-400 hover:text-rose-300 p-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </aside>

        {/* Main Chat Area */}
        <section className="lg:col-span-9 glass-panel rounded-3xl flex flex-col border border-cyan-500/25 overflow-hidden">
          {/* Chat Header */}
          <div className="px-6 py-4 border-b border-slate-800/90 bg-navy-950/70 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#071C24] border border-[#00E5F0]/50 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-[#00E5F0]" />
              </div>
              <div>
                <h1 className="font-display font-bold text-lg text-[#F4FFFF]">
                  RoboMart AI Assistant
                </h1>
                <p className="text-xs text-[#A5BEC3]">
                  Real {provider === 'groq' ? 'Groq' : 'Google Gemini'} AI &bull; Robotics, AI, Circuits, Coding &amp; Studies (English / اردو / Roman Urdu)
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleNewChat}
              className="px-3.5 py-1.5 rounded-xl bg-navy-800 hover:bg-navy-700 border border-slate-700 text-xs text-cyan-300 font-semibold inline-flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Reset Thread
            </button>
          </div>

          {/* Missing Key Alert */}
          {status && !(status.providers?.[provider]?.configured ?? status.configured) && (
            <div className="mx-5 mt-4 p-3.5 rounded-2xl bg-amber-500/15 border border-amber-400/35 text-amber-200 text-xs flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <strong>
                  {provider === 'groq' ? 'GROQ_API_KEY' : 'GEMINI_API_KEY'} not detected on backend:
                </strong>{' '}
                Set{' '}
                <code className="px-1.5 py-0.5 rounded bg-navy-950 text-cyan-300">
                  {provider === 'groq' ? 'GROQ_API_KEY' : 'GEMINI_API_KEY'}
                </code>{' '}
                in <code className="px-1.5 py-0.5 rounded bg-navy-950 text-cyan-300">backend/.env</code>{' '}
                and restart FastAPI to enable live responses.
              </div>
            </div>
          )}

          {/* Messages Viewport */}
          <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6 max-h-[58vh]">
            {activeSession.messages.length === 0 ? (
              <div className="py-6 space-y-6">
                <div className="text-center max-w-xl mx-auto">
                  <div className="w-14 h-14 rounded-2xl bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center mx-auto mb-3">
                    <Bot className="w-7 h-7 text-cyan-400" />
                  </div>
                  <h2 className="font-display text-2xl font-bold text-white">
                    Ask Anything About Robotics, AI &amp; Studies
                  </h2>
                  <p className="text-sm text-slate-400 mt-1.5">
                    Powered by{' '}
                    <span className="text-cyan-300 font-mono">
                      {status?.providers?.[provider]?.model ||
                        (provider === 'groq' ? 'qwen/qwen3.8-27b' : 'gemini-3.8-flash')}
                    </span>{' '}
                    connected directly to RoboMart&apos;s 20+ Projects Library and Hardware Store.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-3xl mx-auto">
                  {STARTER_PROMPTS.map((item) => (
                    <button
                      key={item.lang}
                      type="button"
                      onClick={() => sendMessage(item.prompt)}
                      className="text-left p-4 rounded-2xl bg-navy-950/80 hover:bg-navy-900 border border-slate-800 hover:border-cyan-400/45 transition group"
                    >
                      <span className="text-[10px] font-mono uppercase tracking-wider text-cyan-400 block mb-1">
                        {item.lang}
                      </span>
                      <span className="text-xs text-slate-200 group-hover:text-white leading-relaxed block">
                        {item.prompt}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              activeSession.messages.map((msg) => {
                const isUser = msg.role === 'user';
                return (
                  <div
                    key={msg.id}
                    className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
                  >
                    {!isUser && (
                      <div className="w-8 h-8 rounded-xl bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center shrink-0 mt-1">
                        <Sparkles className="w-4 h-4 text-cyan-300" />
                      </div>
                    )}

                    <div
                      className={`max-w-[88%] sm:max-w-[80%] rounded-2xl p-4 ${
                        isUser
                          ? 'bg-electric-500/25 border border-electric-400/40 text-white'
                          : 'bg-navy-950/85 border border-slate-800 text-slate-100'
                      }`}
                    >
                      {isUser ? (
                        <p className="text-sm whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                      ) : (
                        <>
                          <ChatMessageBody content={msg.content} />

                          {/* Matched RoboMart Projects */}
                          {msg.recommendedProjects && msg.recommendedProjects.length > 0 && (
                            <div className="mt-4 pt-3 border-t border-slate-800/90 space-y-2">
                              <div className="text-[11px] font-mono uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
                                <Cpu className="w-3.5 h-3.5" />
                                Related RoboMart Projects
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                                {msg.recommendedProjects.map((proj) => (
                                  <Link
                                    key={proj.id}
                                    to={`/student-projects/${proj.id}`}
                                    className="p-2.5 rounded-xl bg-navy-900/90 hover:bg-navy-800 border border-slate-700/80 hover:border-cyan-400/50 transition block"
                                  >
                                    <div className="font-semibold text-xs text-white truncate">
                                      {proj.title}
                                    </div>
                                    <div className="text-[11px] text-cyan-300 font-mono mt-0.5">
                                      {formatPKR(proj.estimated_budget_pkr)}
                                    </div>
                                    <div className="text-[10px] text-slate-400">
                                      {proj.difficulty_level}
                                    </div>
                                  </Link>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Matched RoboMart Products */}
                          {msg.recommendedProducts && msg.recommendedProducts.length > 0 && (
                            <div className="mt-3 pt-3 border-t border-slate-800/90 space-y-2">
                              <div className="text-[11px] font-mono uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                                <Package className="w-3.5 h-3.5" />
                                Available RoboMart Hardware
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                                {msg.recommendedProducts.map((prod) => (
                                  <Link
                                    key={prod.id}
                                    to={`/products/${prod.id}`}
                                    className="p-2.5 rounded-xl bg-navy-900/90 hover:bg-navy-800 border border-slate-700/80 hover:border-emerald-400/50 transition block"
                                  >
                                    <div className="font-semibold text-xs text-white truncate">
                                      {prod.name}
                                    </div>
                                    <div className="text-[11px] text-emerald-300 font-mono mt-0.5">
                                      {formatPKR(prod.price_pkr)}
                                    </div>
                                    <div className="text-[10px] text-slate-400 truncate">
                                      {prod.category_name || prod.product_type}
                                    </div>
                                  </Link>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Footer: Copy Answer + Model Meta */}
                          <div className="mt-3 pt-2.5 border-t border-slate-800/70 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                            <span className="font-mono">
                              {(msg.provider || provider).toUpperCase()} &bull; {msg.model || 'qwen/qwen3.8-27b'}
                              {msg.usage?.total_tokens ? ` • ${msg.usage.total_tokens} tokens` : ''}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCopyAnswer(msg.id, msg.content)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-navy-900 hover:bg-navy-800 border border-slate-700 text-slate-300 hover:text-cyan-300 transition"
                            >
                              {copiedId === msg.id ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                                  Copied Answer
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5" />
                                  Copy Answer
                                </>
                              )}
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                );
              })
            )}

            {/* Loading Indicator */}
            {sending && (
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4 text-cyan-300 animate-spin" />
                </div>
                <div className="rounded-2xl px-4 py-3 bg-navy-950/90 border border-cyan-500/30 text-xs text-cyan-200 flex items-center gap-2">
                  <span>{provider === 'groq' ? 'Groq AI is thinking' : 'Gemini is thinking'}</span>
                  <span className="inline-flex gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-bounce" />
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-bounce [animation-delay:150ms]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-bounce [animation-delay:300ms]" />
                  </span>
                </div>
              </div>
            )}

            {errorMsg && (
              <div className="p-3.5 rounded-2xl bg-rose-500/15 border border-rose-400/40 text-rose-200 text-xs flex items-center justify-between gap-3">
                <span>{errorMsg}</span>
                <button
                  type="button"
                  onClick={() => {
                    const lastUser = [...activeSession.messages]
                      .reverse()
                      .find((m) => m.role === 'user');
                    if (lastUser) sendMessage(lastUser.content);
                  }}
                  className="px-3 py-1 rounded-lg bg-rose-500/25 hover:bg-rose-500/35 text-white font-semibold shrink-0"
                >
                  Retry
                </button>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Input Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-4 border-t border-slate-800 bg-navy-950/80"
          >
            <div className="flex items-end gap-3">
              <textarea
                rows={2}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask in English, Urdu (اردو), or Roman Urdu... (Shift+Enter for new line)"
                className="flex-1 px-4 py-3 rounded-2xl bg-navy-900 border border-slate-700 focus:border-cyan-400 focus:outline-none text-sm text-white placeholder:text-slate-500 resize-none"
              />
              <button
                type="submit"
                disabled={sending || !input.trim()}
                className="px-5 py-3.5 rounded-2xl cyber-btn-primary text-sm inline-flex items-center gap-2 disabled:opacity-45 shrink-0"
              >
                <Send className="w-4 h-4" />
                Send
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
