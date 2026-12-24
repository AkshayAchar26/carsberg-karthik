import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Tooltip } from 'antd';
import {
  Bot,
  MessageSquare,
  RotateCcw,
  Send,
  X,
  AlertCircle,
  ExternalLink,
  Loader2,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  useCockpit,
  type CarPaintKey,
  type DriveModeKey,
} from '@/src/context/CockpitContext';
import { useQuoteModal } from '@/src/context/QuoteModalContext';
import type { VehicleSize } from '@/src/types/carsberg';
import { STUDIO_EASE } from '@/src/components/shared/MotionPrimitives';
import { buildWhatsAppUrl } from '@/src/lib/format';
import { cn } from '@/src/lib/utils';

interface AgentStep {
  tool: string;
  summary: string;
}

interface BookingSuggestion {
  label: string;
  itemName?: string;
  vehicleSize?: string;
  customMessage: string;
}

type ClientAction =
  | {
      type: 'control_3d_car';
      paintFinish?: CarPaintKey;
      explodePpfShield?: boolean;
      driveMode?: DriveModeKey;
      headlightsOn?: boolean;
      cameraChapter?: string;
    }
  | {
      type: 'navigate';
      path: string;
    }
  | {
      type: 'open_quote_modal';
      serviceName?: string;
      vehicleSize?: VehicleSize;
    };

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  steps?: AgentStep[];
  bookingSuggestion?: BookingSuggestion | null;
}

const WELCOME_MESSAGE: ChatMessage = {
  id: 'welcome',
  role: 'model',
  text: 'Hi! I am the CARSBERG AI Agent. I can calculate exact INR estimates, recommend PPF or 9H ceramic packages, control the live 3D car (paint, PPF shield, camera angles), navigate pages, or prepare your booking.',
};

const QUICK_PROMPTS = [
  'Show Stealth Matte PPF & lift the 3D shield',
  'Estimate 9H Ceramic + Interior Detailing for my SUV',
  'Orbit 3D car to the cabin & show interior care',
  'Request an inspection quote for Full-Body PPF',
];

const ALLOWED_PAINTS = new Set<CarPaintKey>(['turquoise', 'crimson', 'graphite', 'obsidian', 'stealth']);
const ALLOWED_MODES = new Set<DriveModeKey>(['wash', 'polish', 'ceramic', 'ppf']);
const ALLOWED_CHAPTERS = new Set(['hero', 'ppf', 'ceramic', 'cabin', 'wheels', 'rear', 'visit']);
const ALLOWED_SIZES = new Set<VehicleSize>(['Hatchback', 'Sedan', 'SUV', 'Luxury']);

export function StudioChatbot() {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    setPaintFinish,
    setShieldExploded,
    setDriveMode,
    setHeadlightsOn,
    blipRpm,
  } = useCockpit();
  const { openQuoteModal } = useQuoteModal();

  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  const listEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      listEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [messages, isLoading, open]);

  useEffect(() => {
    if (open) {
      const t = window.setTimeout(() => inputRef.current?.focus(), 180);
      return () => window.clearTimeout(t);
    }
  }, [open]);

  const executeClientActions = (actions: ClientAction[] | undefined) => {
    if (!Array.isArray(actions) || actions.length === 0) return;

    for (const action of actions) {
      if (action.type === 'control_3d_car') {
        if (action.paintFinish && ALLOWED_PAINTS.has(action.paintFinish)) {
          setPaintFinish(action.paintFinish);
        }
        if (typeof action.explodePpfShield === 'boolean') {
          setShieldExploded(action.explodePpfShield);
        }
        if (action.driveMode && ALLOWED_MODES.has(action.driveMode)) {
          setDriveMode(action.driveMode);
        }
        if (typeof action.headlightsOn === 'boolean') {
          setHeadlightsOn(action.headlightsOn);
        }
        if (action.cameraChapter && ALLOWED_CHAPTERS.has(action.cameraChapter)) {
          const chapterId = `chapter-${action.cameraChapter}`;
          if (location.pathname !== '/') {
            navigate('/');
            window.setTimeout(() => {
              document.getElementById(chapterId)?.scrollIntoView({
                behavior: 'smooth',
                block: 'start',
              });
            }, 320);
          } else {
            document.getElementById(chapterId)?.scrollIntoView({
              behavior: 'smooth',
              block: 'start',
            });
          }
        }
        blipRpm(6400);
      } else if (action.type === 'navigate') {
        if (
          typeof action.path === 'string' &&
          action.path.startsWith('/') &&
          !action.path.startsWith('//')
        ) {
          navigate(action.path);
        }
      } else if (action.type === 'open_quote_modal') {
        openQuoteModal({
          serviceName: action.serviceName,
          vehicleSize:
            action.vehicleSize && ALLOWED_SIZES.has(action.vehicleSize)
              ? action.vehicleSize
              : undefined,
        });
      }
    }
  };

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isLoading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const nextThread = [...messages, userMsg];
    setMessages(nextThread);
    setInput('');
    setErrorText(null);
    setIsLoading(true);

    const apiMessages = nextThread
      .filter((m) => m.id !== 'welcome')
      .slice(-16)
      .map((m) => ({ role: m.role, text: m.text }));

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: apiMessages }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        reply?: string;
        steps?: AgentStep[];
        clientActions?: ClientAction[];
        bookingSuggestion?: BookingSuggestion | null;
        error?: string;
      };

      if (!res.ok || !data.reply) {
        setErrorText(
          data.error || 'Could not reach the studio AI agent right now. Please try again.'
        );
        return;
      }

      // Execute live 3D car / navigation / quote actions requested by the AI Agent
      executeClientActions(data.clientActions);

      setMessages((prev) => [
        ...prev,
        {
          id: `m-${Date.now()}`,
          role: 'model',
          text: data.reply!,
          steps: Array.isArray(data.steps) ? data.steps : [],
          bookingSuggestion: data.bookingSuggestion ?? null,
        },
      ]);
    } catch {
      setErrorText('Network issue reaching the studio AI agent. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const handleReset = () => {
    setMessages([WELCOME_MESSAGE]);
    setErrorText(null);
    setInput('');
  };

  const whatsappHref = buildWhatsAppUrl(
    'Hi CARSBERG Mysuru! I was chatting with your AI Detailing Agent and would like to book a bay slot.'
  );

  return (
    <div className="fixed bottom-5 lg:bottom-[86px] right-5 z-40 flex flex-col items-end">
      {/* Expandable Automotive AI Agent Panel */}
      <AnimatePresence>
        {open && (
          <motion.section
            key="carsberg-agent-panel"
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.96 }}
            transition={{ duration: 0.24, ease: STUDIO_EASE }}
            aria-label="CARSBERG AI Detailing Agent"
            className="mb-3 flex h-[520px] max-h-[calc(100vh-150px)] w-[calc(100vw-2.5rem)] sm:w-[400px] flex-col overflow-hidden rounded-[14px] bg-[#0D1118] border border-white/[0.15] shadow-[0_24px_64px_rgba(0,0,0,0.75)]"
          >
            {/* Ambient Top Accent Line */}
            <div className="ambient-led-line h-[2px] w-full shrink-0" aria-hidden="true" />

            {/* Agent Header */}
            <div className="flex items-center justify-between gap-3 border-b border-white/[0.1] bg-[#121722] px-4 py-3.5 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#1B897E]/20 border border-[#1B897E]/45 text-[#8CB7AE]">
                  <Bot className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <div className="leading-tight min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-display text-sm font-bold text-white truncate">
                      CARSBERG AI Agent
                    </span>
                    <Sparkles className="h-3.5 w-3.5 text-[#EDB635] shrink-0" aria-hidden="true" />
                  </div>
                  <div className="text-[11px] text-[#9BA3B0] truncate">
                    Live 3D Car Control · Pricing · Booking
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <Tooltip title="Restart conversation" placement="top">
                  <button
                    type="button"
                    onClick={handleReset}
                    aria-label="Restart AI agent conversation"
                    className="flex h-8 w-8 items-center justify-center rounded-[7px] text-[#9BA3B0] hover:bg-white/[0.08] hover:text-white transition-colors cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </Tooltip>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close AI agent"
                  className="flex h-8 w-8 items-center justify-center rounded-[7px] text-[#9BA3B0] hover:bg-white/[0.08] hover:text-white transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Messages Thread */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
              {messages.map((msg) => {
                const isUser = msg.role === 'user';
                return (
                  <div
                    key={msg.id}
                    className={cn(
                      'flex flex-col gap-1.5',
                      isUser ? 'items-end' : 'items-start'
                    )}
                  >
                    {/* Agent Action Proof-of-Work Steps */}
                    {!isUser && msg.steps && msg.steps.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 max-w-[92%]">
                        {msg.steps.map((step, sIdx) => (
                          <span
                            key={`${msg.id}-step-${sIdx}`}
                            className="inline-flex items-center gap-1 rounded-[6px] border border-[#EDB635]/35 bg-[#EDB635]/12 px-2 py-0.5 text-[11px] font-medium text-[#EDB635]"
                          >
                            <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                            <span>{step.summary}</span>
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Message Bubble */}
                    <div
                      className={cn(
                        'max-w-[88%] rounded-[12px] px-3.5 py-2.5 text-[13px] leading-relaxed whitespace-pre-wrap break-words',
                        isUser
                          ? 'bg-[#1B897E] text-white rounded-br-[4px]'
                          : 'bg-[#151E1C] text-[#E5E9F0] border border-[#C9E5D9]/12 rounded-bl-[4px]'
                      )}
                    >
                      {msg.text}
                    </div>

                    {/* Optional One-Tap WhatsApp Booking Card Generated by Agent */}
                    {!isUser && msg.bookingSuggestion && (
                      <a
                        href={buildWhatsAppUrl(msg.bookingSuggestion.customMessage)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#EDB635]/45 bg-[#EDB635]/15 px-3 py-1.5 text-xs font-semibold text-[#EDB635] hover:bg-[#EDB635]/25 hover:text-white transition-colors"
                      >
                        <span>{msg.bookingSuggestion.label}</span>
                        <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                );
              })}

              {/* Quick Starter Suggestions on Fresh Chat */}
              {messages.length === 1 && !isLoading && (
                <div className="pt-1 flex flex-wrap gap-1.5">
                  {QUICK_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => void sendMessage(prompt)}
                      className="rounded-[8px] border border-white/[0.12] bg-[#141C1A] px-2.5 py-1.5 text-left text-xs text-[#D1D5DB] hover:border-[#1B897E] hover:text-white transition-colors cursor-pointer"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              )}

              {/* Live Agent Tool Execution Indicator */}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="inline-flex items-center gap-2 rounded-[12px] rounded-bl-[4px] bg-[#151E1C] border border-white/[0.1] px-3.5 py-2.5 text-xs text-[#9BA3B0]">
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-[#1B897E]" aria-hidden="true" />
                    <span>Agent checking studio tools…</span>
                  </div>
                </div>
              )}

              {/* Error Banner */}
              {errorText && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-[10px] border border-[#DC2626]/40 bg-[#DC2626]/12 px-3 py-2.5 text-xs text-[#FCA5A5]"
                >
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-[#F87171]" aria-hidden="true" />
                  <span>{errorText}</span>
                </div>
              )}

              <div ref={listEndRef} />
            </div>

            {/* Input Bar + Direct WhatsApp Handoff */}
            <div className="border-t border-white/[0.1] bg-[#10151F] p-3 space-y-2.5 shrink-0">
              <form onSubmit={handleSubmit} className="flex items-center gap-2">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  maxLength={1200}
                  disabled={isLoading}
                  placeholder="Ask to estimate, change 3D paint, or book..."
                  aria-label="Message CARSBERG AI Detailing Agent"
                  className="h-10 flex-1 rounded-[9px] border border-white/[0.14] bg-[#0A0F0E] px-3 text-sm text-white placeholder:text-[#6B7280] focus:border-[#1B897E] focus:outline-none disabled:opacity-60"
                />
                <button
                  type="submit"
                  disabled={isLoading || !input.trim()}
                  aria-label="Send message to AI agent"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[9px] bg-[#1B897E] text-white hover:bg-[#157168] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                </button>
              </form>

              <div className="flex items-center justify-between text-[11px] text-[#9BA3B0] px-0.5">
                <span>Srirampura, Mysuru</span>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-[#EDB635] hover:text-white transition-colors"
                >
                  <span>Book via WhatsApp</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Bottom-Right Floating AI Agent Launcher Button */}
      <Tooltip
        title={open ? 'Close CARSBERG AI Agent' : 'Chat with CARSBERG AI Agent'}
        placement="left"
      >
        <motion.button
          type="button"
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.35, duration: 0.28 }}
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-label={open ? 'Close CARSBERG AI Agent' : 'Open CARSBERG AI Agent'}
          className="flex h-13 w-13 items-center justify-center rounded-full bg-[#1B897E] text-white shadow-[0_12px_30px_rgba(27,137,126,0.45)] border border-[#C9E5D9]/25 transition-transform duration-200 hover:scale-105 hover:bg-[#157168] active:scale-95 cursor-pointer"
        >
          {open ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <MessageSquare className="h-5 w-5" aria-hidden="true" />
          )}
        </motion.button>
      </Tooltip>
    </div>
  );
}
