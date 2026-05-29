import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import {
  useListOpenaiConversations,
  useCreateOpenaiConversation,
  useGetOpenaiConversation,
} from "@workspace/api-client-react";
import { Send, Bot, Sparkles, SlidersHorizontal, Plus, WifiOff } from "lucide-react";
import { useHotelData } from "@/contexts/HotelDataContext";
import { HotelDataModal } from "@/components/HotelDataModal";
import { API_ORIGIN } from "@/lib/apiBase";

interface LocalMessage {
  id: number;
  role: string;
  content: string;
}

const SUGGESTED_PROMPTS = [
  "How can I increase my hotel's revenue this quarter?",
  "What are the most effective ways to reduce operating costs?",
  "How do I improve my direct booking rate vs OTA?",
  "What pricing strategy should I use for peak and off-peak seasons?",
];

// ─── Typing dots animation ────────────────────────────────────────────────

function TypingDots() {
  return (
    <div className="flex items-center gap-1.5 py-1 px-1">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="w-2 h-2 rounded-full bg-primary/50 animate-bounce"
          style={{ animationDelay: `${i * 0.18}s`, animationDuration: "0.9s" }}
        />
      ))}
    </div>
  );
}

// ─── Message bubble ───────────────────────────────────────────────────────

function MessageBubble({ msg }: { msg: LocalMessage }) {
  const isUser = msg.role === "user";

  const rendered = useMemo(() => {
    const lines = msg.content.split("\n");
    return lines.map((line, i) => {
      // Bold headers: **text**
      if (/^\*\*.+\*\*$/.test(line.trim()))
        return <p key={i} className="font-semibold text-foreground mt-3 mb-0.5 first:mt-0 text-sm">{line.trim().slice(2, -2)}</p>;
      // Markdown headings: ### text
      if (/^#{1,3}\s/.test(line))
        return <p key={i} className="font-semibold text-foreground mt-3 mb-0.5 first:mt-0 text-sm">{line.replace(/^#{1,3}\s/, "")}</p>;
      // Bullet / list items
      if (/^[-•*]\s/.test(line))
        return (
          <div key={i} className="flex gap-2 text-sm leading-relaxed">
            <span className="text-primary mt-[3px] shrink-0">•</span>
            <span>{line.slice(2).trim()}</span>
          </div>
        );
      // Numbered list
      if (/^\d+\.\s/.test(line))
        return (
          <div key={i} className="flex gap-2 text-sm leading-relaxed">
            <span className="text-primary font-mono shrink-0 text-xs mt-[3px]">{line.match(/^\d+/)?.[0]}.</span>
            <span>{line.replace(/^\d+\.\s/, "")}</span>
          </div>
        );
      // Horizontal rule
      if (/^---+$/.test(line.trim()))
        return <hr key={i} className="border-border my-2" />;
      // Empty line
      if (line.trim() === "")
        return <div key={i} className="h-1.5" />;
      return <p key={i} className="text-sm leading-relaxed">{line}</p>;
    });
  }, [msg.content]);

  return (
    <div className={`flex items-end gap-2.5 ${isUser ? "justify-end" : "justify-start"}`}>
      {!isUser && (
        <div className="w-7 h-7 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0 mb-1">
          <Bot className="w-3.5 h-3.5 text-primary" />
        </div>
      )}
      <div
        className={`max-w-[78%] rounded-2xl px-4 py-3.5 shadow-sm ${
          isUser
            ? "bg-primary text-primary-foreground rounded-br-sm"
            : "bg-white border border-border text-foreground rounded-bl-sm"
        }`}
        data-testid={`message-${msg.role}-${msg.id}`}
      >
        {isUser ? (
          <p className="text-sm leading-relaxed">{msg.content}</p>
        ) : (
          <div className="space-y-0.5">{rendered}</div>
        )}
      </div>
    </div>
  );
}

// ─── Main chat component ──────────────────────────────────────────────────

export default function Chat() {
  const { hotelData, hasData } = useHotelData();
  const [showDataModal, setShowDataModal] = useState(false);

  // ── Conversation state ──────────────────────────────────────────────────
  const [activeConversationId, setActiveConversationId] = useState<number | null>(null);
  const [messages, setMessages] = useState<LocalMessage[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingText, setStreamingText] = useState("");
  const [isWaiting, setIsWaiting] = useState(false);
  const [input, setInput] = useState("");

  // "standalone" = backend unavailable, use /api/chat serverless function
  const [standaloneMode, setStandaloneMode] = useState<boolean | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const createConversation = useCreateOpenaiConversation();

  // ── Backend detection ───────────────────────────────────────────────────
  const {
    data: conversations,
    isLoading: isLoadingConversations,
    isError: conversationsError,
  } = useListOpenaiConversations();

  useEffect(() => {
    if (conversationsError) {
      // Backend unavailable — switch to standalone mode
      setStandaloneMode(true);
      return;
    }
    if (!isLoadingConversations && conversations !== undefined) {
      setStandaloneMode(false);
      if (conversations.length > 0) {
        if (!activeConversationId) setActiveConversationId(conversations[0].id);
      } else {
        createConversation.mutate(
          { data: { title: "New Analysis" } },
          { onSuccess: (d) => setActiveConversationId(d.id) }
        );
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversations, isLoadingConversations, conversationsError]);

  // ── Load existing conversation history ──────────────────────────────────
  const { data: convData } = useGetOpenaiConversation(
    activeConversationId as number,
    {
      query: {
        enabled: !standaloneMode && !!activeConversationId,
        queryKey: ["getOpenaiConversation", activeConversationId],
      },
    }
  );

  useEffect(() => {
    if (convData?.messages) setMessages(convData.messages);
  }, [convData]);

  // ── Auto-scroll ─────────────────────────────────────────────────────────
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, streamingText]);

  // ── Send message (SSE mode — full backend) ──────────────────────────────
  const sendSSE = useCallback(
    async (text: string) => {
      if (!activeConversationId) return;
      setInput("");
      setMessages((prev) => [...prev, { id: Date.now(), role: "user", content: text }]);
      setIsWaiting(true);
      setStreamingText("");

      try {
        const resp = await fetch(
          `${API_ORIGIN}/api/openai/conversations/${activeConversationId}/messages`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              content: text,
              hotelData: hasData ? hotelData : undefined,
            }),
          }
        );

        if (!resp.ok || !resp.body) throw new Error("Network error");

        setIsWaiting(false);
        setIsStreaming(true);

        const reader = resp.body.getReader();
        const decoder = new TextDecoder();
        let accumulated = "";
        let buffer = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";
          for (const line of lines) {
            if (!line.startsWith("data: ")) continue;
            try {
              const d = JSON.parse(line.slice(6));
              if (d.done) break;
              if (d.error) throw new Error(d.error);
              if (d.content) { accumulated += d.content; setStreamingText(accumulated); }
            } catch { /* ignore parse errors */ }
          }
        }

        setMessages((prev) => [
          ...prev,
          { id: Date.now(), role: "assistant", content: accumulated || "AI temporarily unavailable." },
        ]);
        setStreamingText("");
        setIsStreaming(false);
        inputRef.current?.focus();
      } catch {
        setIsWaiting(false);
        setIsStreaming(false);
        setMessages((prev) => [
          ...prev,
          { id: Date.now(), role: "assistant", content: "AI temporarily unavailable. Please try again in a moment." },
        ]);
      }
    },
    [activeConversationId, hotelData, hasData]
  );

  // ── Send message (standalone mode — /api/chat serverless function) ───────
  const sendStandalone = useCallback(
    async (text: string) => {
      setInput("");
      const userMsg = { id: Date.now(), role: "user", content: text };
      setMessages((prev) => {
        const updated = [...prev, userMsg];
        // Async send with updated history
        void (async () => {
          setIsWaiting(true);
          try {
            const resp = await fetch(`${API_ORIGIN}/api/chat`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                message: text,
                hotelData: hasData ? hotelData : undefined,
                history: updated.slice(-14).map((m) => ({ role: m.role, content: m.content })),
              }),
            });
            const data = await resp.json();
            setMessages((m) => [
              ...m,
              { id: Date.now(), role: "assistant", content: data.reply ?? "AI temporarily unavailable." },
            ]);
          } catch {
            setMessages((m) => [
              ...m,
              { id: Date.now(), role: "assistant", content: "AI temporarily unavailable. Please try again in a moment." },
            ]);
          } finally {
            setIsWaiting(false);
            inputRef.current?.focus();
          }
        })();
        return updated;
      });
    },
    [hotelData, hasData]
  );

  // ── Unified send ────────────────────────────────────────────────────────
  const sendMessage = useCallback(
    (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || isWaiting || isStreaming) return;
      if (standaloneMode) sendStandalone(trimmed);
      else sendSSE(trimmed);
    },
    [standaloneMode, isWaiting, isStreaming, sendStandalone, sendSSE]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleNewConversation = () => {
    if (standaloneMode) {
      setMessages([]);
      return;
    }
    createConversation.mutate(
      { data: { title: "New Analysis" } },
      { onSuccess: (d) => { setActiveConversationId(d.id); setMessages([]); } }
    );
  };

  // ── Input ready when: standalone mode resolved OR conversation ID loaded ─
  const isReady = standaloneMode === true || (standaloneMode === false && !!activeConversationId);
  const isConnecting = standaloneMode === null;
  const isBusy = isWaiting || isStreaming;

  const isEmpty = messages.length === 0 && !isBusy;

  return (
    <div className="flex flex-col h-full bg-background overflow-hidden">
      {/* Header */}
      <div className="shrink-0 border-b border-border bg-white/90 backdrop-blur-sm px-4 md:px-6 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4 text-primary" />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm font-semibold leading-tight truncate">Zythera AI</h2>
            <p className="text-xs text-muted-foreground leading-tight">Hotel Financial Consultant</p>
          </div>
          {standaloneMode && (
            <div className="flex items-center gap-1 text-[10px] font-medium text-amber-600 bg-amber-50 border border-amber-200 px-2 py-1 rounded-full shrink-0">
              <WifiOff className="w-3 h-3" />
              Offline mode
            </div>
          )}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {hasData ? (
            <button
              onClick={() => setShowDataModal(true)}
              className="flex items-center gap-1.5 text-xs font-medium bg-green-50 text-green-700 border border-green-200 px-3 py-1.5 rounded-full hover:bg-green-100 transition-colors min-h-[30px]"
              data-testid="button-hotel-data-active"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
              Personalized
            </button>
          ) : (
            <button
              onClick={() => setShowDataModal(true)}
              className="flex items-center gap-1.5 text-xs font-medium bg-primary/8 text-primary border border-primary/20 px-3 py-1.5 rounded-full hover:bg-primary/15 transition-colors min-h-[30px]"
              data-testid="button-add-hotel-data"
            >
              <SlidersHorizontal className="w-3 h-3" />
              Add hotel data
            </button>
          )}
          <button
            onClick={handleNewConversation}
            className="w-8 h-8 rounded-xl bg-secondary hover:bg-secondary/70 border border-border flex items-center justify-center transition-colors"
            title="New conversation"
            data-testid="button-new-conversation"
          >
            <Plus className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-4 md:px-6 py-5 space-y-4 scroll-smooth overscroll-contain"
      >
        {isEmpty && (
          <div className="flex flex-col items-center justify-center h-full text-center pt-4 pb-8">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-4">
              <Bot className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-base font-semibold mb-1.5">
              {hasData ? "Your personalized AI consultant is ready" : "How can I help your hotel?"}
            </h3>
            <p className="text-muted-foreground text-sm max-w-xs mb-7 leading-relaxed">
              {hasData
                ? "I have your hotel data loaded. Ask me anything about revenue, pricing, or costs."
                : "Add your hotel data above for personalized advice, or ask me a general question."}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full max-w-lg">
              {SUGGESTED_PROMPTS.map((prompt, i) => (
                <button
                  key={i}
                  onClick={() => sendMessage(prompt)}
                  disabled={!isReady}
                  className="text-left text-sm px-4 py-3 rounded-xl border border-border bg-white hover:border-primary/40 hover:bg-primary/5 transition-all text-muted-foreground hover:text-foreground leading-snug disabled:opacity-40 disabled:cursor-not-allowed min-h-[56px]"
                  data-testid={`suggested-prompt-${i}`}
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <MessageBubble key={msg.id} msg={msg} />
        ))}

        {/* Streaming / waiting indicator */}
        {(isWaiting || isStreaming) && (
          <div className="flex items-end gap-2.5">
            <div className="w-7 h-7 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0 mb-1">
              <Bot className="w-3.5 h-3.5 text-primary" />
            </div>
            <div className="max-w-[78%] bg-white border border-border rounded-2xl rounded-bl-sm px-4 py-3.5 shadow-sm">
              {isWaiting ? (
                <TypingDots />
              ) : (
                <div className="text-sm leading-relaxed whitespace-pre-wrap">
                  {streamingText}
                  <span className="inline-block w-0.5 h-4 bg-primary ml-0.5 animate-pulse align-middle" />
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Input bar */}
      <div className="shrink-0 px-4 md:px-6 py-3.5 bg-white/90 backdrop-blur-sm border-t border-border">
        <form onSubmit={handleSubmit} className="flex items-center gap-2.5 max-w-3xl mx-auto">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              isConnecting
                ? "Connecting…"
                : hasData
                ? "Ask about your hotel's revenue, pricing, costs…"
                : "Ask about revenue, pricing, costs…"
            }
            className="flex-1 bg-background border border-input rounded-2xl px-4 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary transition-all placeholder:text-muted-foreground/70 shadow-sm disabled:opacity-50 min-h-[48px]"
            disabled={isBusy || isConnecting}
            autoComplete="off"
            data-testid="input-chat-message"
          />
          <button
            type="submit"
            disabled={!input.trim() || isBusy || isConnecting}
            className="w-12 h-12 rounded-2xl bg-primary text-primary-foreground flex items-center justify-center shrink-0 hover:bg-primary/90 active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-sm"
            data-testid="button-send-message"
          >
            <Send className="w-4 h-4 ml-0.5" />
          </button>
        </form>
      </div>

      <HotelDataModal open={showDataModal} onClose={() => setShowDataModal(false)} />
    </div>
  );
}
