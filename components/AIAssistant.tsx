"use client";

import { useEffect, useRef, useState } from "react";
import type { VenueType } from "@/lib/types";

interface Message {
  id: number;
  from: "user" | "bot";
  text: string;
  suggestions?: string[];
}

interface Context {
  venueId?: string;
  venueType?: VenueType;
  guests?: number;
  dateStart?: string;
  dateEnd?: string;
}

const SEED: Message = {
  id: 0,
  from: "bot",
  text:
    "Salam! I'm Hala, your Majlis concierge. Ask me about availability, pricing, or which venue suits your event.",
  suggestions: [
    "Wedding for 500 guests",
    "Conference next month",
    "How does pricing work?",
  ],
};

export default function AIAssistant({ context }: { context?: Context }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([SEED]);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const idRef = useRef(1);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open]);

  useEffect(() => {
    function handleOpen() {
      setOpen(true);
    }
    window.addEventListener("majlis:open-concierge", handleOpen);
    return () =>
      window.removeEventListener("majlis:open-concierge", handleOpen);
  }, []);

  async function sendMessage(text: string) {
    if (!text.trim() || sending) return;
    const userMsg: Message = {
      id: idRef.current++,
      from: "user",
      text: text.trim(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setDraft("");
    setSending(true);
    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ message: text, context: context ?? {} }),
      });
      const data = await res.json();
      const botMsg: Message = {
        id: idRef.current++,
        from: "bot",
        text: data.text ?? "Sorry — could you rephrase that?",
        suggestions: data.suggestions,
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: idRef.current++,
          from: "bot",
          text: "Network hiccup — please try again.",
        },
      ]);
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Chat with Hala"
        className={[
          "fixed bottom-5 right-5 z-40 grid h-14 w-14 place-items-center rounded-full border border-gold/40 bg-gold-gradient text-navy-300 shadow-gold transition hover:scale-105",
          open ? "scale-95 opacity-0 pointer-events-none" : "",
        ].join(" ")}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-6 w-6"
        >
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
      </button>

      <aside
        className={[
          "fixed bottom-5 right-5 z-40 flex w-[calc(100vw-2.5rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-white/10 bg-navy-100/95 shadow-2xl backdrop-blur-md transition",
          open
            ? "translate-y-0 opacity-100"
            : "pointer-events-none translate-y-3 opacity-0",
        ].join(" ")}
        style={{ height: open ? "min(560px, 80vh)" : "0" }}
      >
        <header className="flex items-center justify-between border-b border-white/10 bg-navy-200/60 px-4 py-3">
          <div className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-gold-gradient font-semibold text-navy-300">
              H
            </span>
            <div>
              <p className="text-sm font-semibold text-white">Hala · Concierge</p>
              <p className="text-[11px] text-emerald-300">
                <span className="mr-1 inline-block h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Online · replies instantly
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close chat"
            className="text-ash-300 hover:text-white"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </header>

        <div
          ref={scrollRef}
          className="flex-1 space-y-3 overflow-y-auto px-4 py-4"
        >
          {messages.map((m) => (
            <MessageBubble
              key={m.id}
              message={m}
              onSuggestion={(s) => sendMessage(s)}
            />
          ))}
          {sending && (
            <div className="flex items-center gap-2 text-xs text-ash-300">
              <Dot /> <Dot delay={0.15} /> <Dot delay={0.3} /> Hala is typing…
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(draft);
          }}
          className="flex items-center gap-2 border-t border-white/10 bg-navy-200/40 px-3 py-3"
        >
          <input
            type="text"
            placeholder="Ask Hala anything…"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            className="input !py-2 !text-sm"
          />
          <button
            type="submit"
            disabled={sending || !draft.trim()}
            className="btn-primary !py-2 !px-3"
            aria-label="Send"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
            >
              <line x1="22" y1="2" x2="11" y2="13" />
              <polygon points="22 2 15 22 11 13 2 9 22 2" />
            </svg>
          </button>
        </form>
      </aside>
    </>
  );
}

function MessageBubble({
  message,
  onSuggestion,
}: {
  message: Message;
  onSuggestion: (s: string) => void;
}) {
  const isUser = message.from === "user";
  return (
    <div
      className={[
        "flex flex-col gap-2",
        isUser ? "items-end" : "items-start",
      ].join(" ")}
    >
      <div
        className={[
          "max-w-[88%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed shadow-soft",
          isUser
            ? "rounded-br-md bg-gold text-navy-300"
            : "rounded-bl-md bg-navy-200/80 text-ash-100",
        ].join(" ")}
      >
        {message.text}
      </div>
      {message.suggestions && message.suggestions.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {message.suggestions.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => onSuggestion(s)}
              className="rounded-full border border-gold/40 bg-gold/5 px-2.5 py-1 text-[11px] font-medium text-gold transition hover:bg-gold/15"
            >
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Dot({ delay = 0 }: { delay?: number }) {
  return (
    <span
      className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-gold"
      style={{ animationDelay: `${delay}s` }}
    />
  );
}
