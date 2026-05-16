import { useState, useEffect, useRef, useCallback } from "react";
import {
  useListOpenaiConversations,
  useCreateOpenaiConversation,
  useGetOpenaiConversation,
} from "@workspace/api-client-react";
import { Send, Bot, Sparkles, SlidersHorizontal, Plus } from "lucide-react";
import { useHotelData } from "@/contexts/HotelDataContext";
import { HotelDataModal } from "@/components/HotelDataModal";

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

function TypingDots() {
  return (
    <div className="flex items-center gap-1 py-1">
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

function MessageBubble({ msg }: { msg: LocalMessage }) {
  const isUser = msg.role === "user";

  const renderContent = (content: string) => {
    const lines = content.split("\n");
    return lines.map((line, i) => {
      if (line.startsWith("**") && line.endsWith("**")) {
        return (
          <p key={i} className="font-semibold text-foreground mt-3 mb-1 first:mt-0">
            {line.slice(2, -2)}
          </p>
        );
      }
      if (line.startsWith("- ") || line.startsWith("• ")) {
        return (
          <div key={i} className="flex gap-2 text-sm leading-relaxed">
            <span className="text-primary mt-0.5 shrink-0">•</span>
            <span>{line.slice(2)}</span>
          </div>
        );
      }
      if (line.trim() === "") return <div key={i} className="h-2" />;
      return (
        <p key={i} className="text-sm leading-relaxed">
          {line}
        </p>
      );
    });
  };

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      {!isUser && (
        <div className="w-8 h-8 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0 mr-3 mt-1">
          <Bot className="w-4 h-4 text-primary" />
        </div>
      )}
      <div
        className={`max-w-[78%] rounded-2xl px-5 py-4 shadow-sm ${
          isUser
            ? "bg-primary text-primary-foreground ml-8 rounded-tr-sm"
            : "bg-white border border-border text-foreground rounded-tl-sm"
        }`}
        data-testid={`message-${msg.role}-${msg.id}`}
      >
        {isUser ? (
          <p className="text-sm leading-relaxed">{msg.content}</p>
        ) : (
          <div className="space-y-1">{renderContent(msg.content)}</div>
        )}
      </div>
    </div>
  );
}

export default function Chat() {
  const { data: conversations, isLoading: isLoadingConversations } =
    useListOpenaiConversations();
  const createConversation = useCreateOpenaiConversation();
  const { hotelData, hasData } = useHotelData();
  const [showDataModal, setShowDataModal] = useState(false);

  const [activeConversationId, setActiveConversationId] = useState<number | null>(null);
  const [input, setInput] = useState("");
  const [optimisticMessages, setOptimisticMessages] = useState<LocalMessage[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingContent, setStreamingContent] = useState("");
  const [isWaitingForStream, setIsWaitingForStream] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isLoadingConversations && conversations) {
      if (conversations.length > 0) {
        if (!activeConversationId) {
          setActiveConversationId(conversations[0].id);
        }
      } else {
        createConversation.mutate(
          { data: { title: "New Analysis" } },
          { onSuccess: (data) => setActiveConversationId(data.id) }
        );
      }
    }
  }, [conversations, isLoadingConversations, activeConversationId, createConversation]);

  const { data: conversationData, isLoading: isLoadingMessages } =
    useGetOpenaiConversation(activeConversationId as number, {
      query: {
        enabled: !!activeConversationId,
        queryKey: ["getOpenaiConversation", activeConversationId],
      },
    });

  useEffect(() => {
    if (conversationData) {
      setOptimisticMessages(conversationData.messages);
    }
  }, [conversationData]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [optimisticMessages, streamingContent]);

  const sendMessage = useCallback(
    async (text: string) => {
      if (!text.trim() || !activeConversationId || isStreaming || isWaitingForStream) return;

      const userMessage = text.trim();
      setInput("");
      setOptimisticMessages((prev) => [
        ...prev,
        { id: Date.now(), role: "user", content: userMessage },
      ]);
      setIsWaitingForStream(true);
      setStreamingContent("");

      try {
        const baseUrl = import.meta.env.BASE_URL;
        const resp = await fetch(
          `${baseUrl}api/openai/conversations/${activeConversationId}/messages`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              content: userMessage,
              hotelData: hasData ? hotelData : undefined,
            }),
          }
        );

        if (!resp.ok) throw new Error("Network error");
        if (!resp.body) throw new Error("No response body");

        setIsWaitingForStream(false);
        setIsStreaming(true);

        const reader = resp.body.getReader();
        const decoder = new TextDecoder();
        let accumulated = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value, { stream: true });
          for (const line of chunk.split("\n")) {
            if (!line.startsWith("data: ")) continue;
            try {
              const data = JSON.parse(line.slice(6));
              if (data.done) break;
              if (data.error) throw new Error(data.error);
              if (data.content) {
                accumulated += data.content;
                setStreamingContent(accumulated);
              }
            } catch {}
          }
        }

        setOptimisticMessages((prev) => [
          ...prev,
          { id: Date.now(), role: "assistant", content: accumulated },
        ]);
        setStreamingContent("");
        setIsStreaming(false);
        inputRef.current?.focus();
      } catch {
        setIsWaitingForStream(false);
        setIsStreaming(false);
        setOptimisticMessages((prev) => [
          ...prev,
          {
            id: Date.now(),
            role: "assistant",
            content: "AI temporarily unavailable. Please try again in a moment.",
          },
        ]);
      }
    },
    [activeConversationId, isStreaming, isWaitingForStream, hotelData, hasData]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleNewConversation = () => {
    createConversation.mutate(
      { data: { title: "New Analysis" } },
      {
        onSuccess: (data) => {
          setActiveConversationId(data.id);
          setOptimisticMessages([]);
        },
      }
    );
  };

  const isIdle = !isWaitingForStream && !isStreaming;
  const isEmpty =
    optimisticMessages.length === 0 && !isLoadingMessages && isIdle;

  return (
    <div className="flex flex-col h-full bg-background overflow-hidden">
      {/* Header */}
      <div className="shrink-0 border-b border-border bg-white/80 backdrop-blur-sm px-4 md:px-6 py-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-primary" />
          </div>
          <div>
            <h2 className="text-sm font-semibold leading-tight">Zythera AI</h2>
            <p className="text-xs text-muted-foreground leading-tight">
              Hotel Financial Consultant
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {hasData ? (
            <button
              onClick={() => setShowDataModal(true)}
              className="flex items-center gap-1.5 text-xs font-medium bg-green-50 text-green-700 border border-green-200 px-3 py-1.5 rounded-full hover:bg-green-100 transition-colors"
              data-testid="button-hotel-data-active"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 shrink-0" />
              Personalized
            </button>
          ) : (
            <button
              onClick={() => setShowDataModal(true)}
              className="flex items-center gap-1.5 text-xs font-medium bg-primary/8 text-primary border border-primary/20 px-3 py-1.5 rounded-full hover:bg-primary/15 transition-colors"
              data-testid="button-add-hotel-data"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Add hotel data
            </button>
          )}
          <button
            onClick={handleNewConversation}
            className="w-8 h-8 rounded-xl bg-secondary hover:bg-secondary/80 border border-border flex items-center justify-center transition-colors"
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
        className="flex-1 overflow-y-auto px-4 md:px-6 py-6 space-y-5 scroll-smooth"
      >
        {isEmpty && (
          <div className="flex flex-col items-center justify-center h-full text-center pt-8 pb-4">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-5">
              <Bot className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-lg font-semibold mb-2">
              {hasData
                ? "Your personalized AI consultant is ready"
                : "How can I help your hotel today?"}
            </h3>
            <p className="text-muted-foreground text-sm max-w-sm mb-8 leading-relaxed">
              {hasData
                ? "I have your hotel data loaded. Ask me anything about revenue, pricing, or costs."
                : "Ask me anything about hotel finances — or add your data for personalized advice."}
            </p>

            {/* Suggested prompts */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full max-w-lg">
              {SUGGESTED_PROMPTS.map((prompt, i) => (
                <button
                  key={i}
                  onClick={() => sendMessage(prompt)}
                  disabled={!activeConversationId}
                  className="text-left text-sm px-4 py-3 rounded-xl border border-border bg-white hover:border-primary/40 hover:bg-primary/5 transition-all text-muted-foreground hover:text-foreground leading-snug disabled:opacity-40"
                  data-testid={`suggested-prompt-${i}`}
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}

        {optimisticMessages.map((msg) => (
          <MessageBubble key={msg.id} msg={msg} />
        ))}

        {(isWaitingForStream || isStreaming) && (
          <div className="flex justify-start">
            <div className="w-8 h-8 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0 mr-3 mt-1">
              <Bot className="w-4 h-4 text-primary" />
            </div>
            <div className="max-w-[78%] bg-white border border-border rounded-2xl rounded-tl-sm px-5 py-4 shadow-sm">
              {isWaitingForStream ? (
                <TypingDots />
              ) : (
                <div className="space-y-1 text-sm leading-relaxed">
                  {streamingContent}
                  <span className="inline-block w-0.5 h-4 ml-0.5 bg-primary animate-pulse align-middle" />
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="shrink-0 px-4 md:px-6 py-4 bg-white/80 backdrop-blur-sm border-t border-border">
        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-3 max-w-3xl mx-auto"
        >
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about revenue, pricing, costs..."
            className="flex-1 bg-background border border-input rounded-2xl px-5 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all placeholder:text-muted-foreground shadow-sm"
            disabled={isWaitingForStream || isStreaming || !activeConversationId}
            data-testid="input-chat-message"
          />
          <button
            type="submit"
            disabled={!input.trim() || isWaitingForStream || isStreaming || !activeConversationId}
            className="w-12 h-12 rounded-2xl bg-primary text-primary-foreground flex items-center justify-center shrink-0 hover:bg-primary/90 transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-sm"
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
