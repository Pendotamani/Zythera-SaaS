import { useState, useEffect, useRef } from "react";
import { useListOpenaiConversations, useCreateOpenaiConversation, useGetOpenaiConversation } from "@workspace/api-client-react";
import { Send, Bot, User, Loader2, Sparkles, RefreshCcw } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";

export default function Chat() {
  const { data: conversations, isLoading: isLoadingConversations } = useListOpenaiConversations();
  const createConversation = useCreateOpenaiConversation();
  
  const [activeConversationId, setActiveConversationId] = useState<number | null>(null);
  const [input, setInput] = useState("");
  const [optimisticMessages, setOptimisticMessages] = useState<{id: number, role: string, content: string}[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingContent, setStreamingContent] = useState("");
  const [isWaitingForStream, setIsWaitingForStream] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-create or select conversation
  useEffect(() => {
    if (!isLoadingConversations && conversations) {
      if (conversations.length > 0) {
        if (!activeConversationId) {
          setActiveConversationId(conversations[0].id);
        }
      } else {
        createConversation.mutate({ data: { title: "New Analysis" } }, {
          onSuccess: (data) => {
            setActiveConversationId(data.id);
          }
        });
      }
    }
  }, [conversations, isLoadingConversations, activeConversationId, createConversation]);

  const { data: conversationData, isLoading: isLoadingMessages } = useGetOpenaiConversation(
    activeConversationId as number,
    { query: { enabled: !!activeConversationId, queryKey: ['getOpenaiConversation', activeConversationId] } }
  );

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !activeConversationId || isStreaming || isWaitingForStream) return;

    const userMessage = input.trim();
    setInput("");
    
    // Optimistic UI update
    setOptimisticMessages(prev => [...prev, { id: Date.now(), role: "user", content: userMessage }]);
    setIsWaitingForStream(true);
    setStreamingContent("");

    try {
      const baseUrl = import.meta.env.BASE_URL;
      const resp = await fetch(`${baseUrl}api/openai/conversations/${activeConversationId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: userMessage })
      });

      if (!resp.ok) throw new Error("Network response was not ok");
      if (!resp.body) throw new Error("No response body");

      setIsWaitingForStream(false);
      setIsStreaming(true);

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let accumulatedContent = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');
        
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const dataStr = line.slice(6);
            try {
              const data = JSON.parse(dataStr);
              if (data.done) {
                break;
              }
              if (data.content) {
                accumulatedContent += data.content;
                setStreamingContent(accumulatedContent);
              }
            } catch (e) {
              // ignore parse errors for partial chunks
            }
          }
        }
      }

      // Once done, append to optimistic messages and reset streaming
      setOptimisticMessages(prev => [...prev, { id: Date.now(), role: "assistant", content: accumulatedContent }]);
      setStreamingContent("");
      setIsStreaming(false);

    } catch (error) {
      console.error(error);
      setIsWaitingForStream(false);
      setIsStreaming(false);
      setOptimisticMessages(prev => [...prev, { id: Date.now(), role: "assistant", content: "AI temporarily unavailable. Please try again." }]);
    }
  };

  return (
    <div className="flex flex-col h-full bg-background relative">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(212,175,55,0.05),transparent_50%)] pointer-events-none"></div>
      
      <div className="flex-1 overflow-hidden flex justify-center py-6 px-4">
        <div className="w-full max-w-4xl bg-card/60 backdrop-blur-xl border border-white/5 rounded-2xl flex flex-col shadow-2xl relative overflow-hidden">
          
          <div className="h-16 border-b border-border/50 flex items-center px-6 justify-between bg-card/40">
            <div className="flex items-center gap-3">
              <Sparkles className="w-5 h-5 text-primary" />
              <h2 className="font-semibold tracking-wide">Financial Assistant</h2>
            </div>
            {isLoadingConversations && <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />}
          </div>

          <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 scroll-smooth">
            {optimisticMessages.length === 0 && !isWaitingForStream && !isStreaming && !isLoadingMessages && (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-50">
                <Bot className="w-12 h-12 text-primary" />
                <p className="text-lg">How can I assist with your hotel's financial strategy today?</p>
              </div>
            )}

            {optimisticMessages.map((msg, i) => (
              <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] rounded-2xl px-5 py-4 ${msg.role === 'user' ? 'bg-primary/10 border border-primary/20 text-primary-foreground/90 ml-12' : 'bg-secondary/50 border border-border/50 mr-12'}`}>
                  <div className="flex items-start gap-3">
                    {msg.role === 'user' ? null : <Bot className="w-5 h-5 text-primary mt-0.5 shrink-0" />}
                    <div className="prose prose-invert prose-sm max-w-none prose-p:leading-relaxed">
                      {msg.content}
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {(isWaitingForStream || isStreaming) && (
              <div className="flex justify-start">
                <div className="max-w-[80%] rounded-2xl px-5 py-4 bg-secondary/50 border border-border/50 mr-12 min-w-[200px]">
                  <div className="flex items-start gap-3">
                    <Bot className="w-5 h-5 text-primary mt-0.5 shrink-0" />
                    <div className="prose prose-invert prose-sm max-w-none text-foreground/80">
                      {isWaitingForStream ? (
                        <div className="flex items-center gap-2">
                          <Loader2 className="w-4 h-4 animate-spin text-primary" />
                          Zythera AI is analyzing...
                        </div>
                      ) : (
                        <span>{streamingContent}<span className="inline-block w-1.5 h-4 ml-1 bg-primary animate-pulse align-middle"></span></span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="p-4 bg-card/80 border-t border-border/50 backdrop-blur-md">
            <form onSubmit={handleSubmit} className="flex gap-3 relative max-w-3xl mx-auto">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about revenue trends, cost reduction, or pricing..."
                className="flex-1 bg-background/50 border border-border/80 rounded-full px-6 py-4 focus:outline-none focus:ring-1 focus:ring-primary/50 focus:border-primary/50 transition-all"
                disabled={isWaitingForStream || isStreaming || !activeConversationId}
              />
              <button 
                type="submit"
                disabled={!input.trim() || isWaitingForStream || isStreaming || !activeConversationId}
                className="bg-primary text-primary-foreground w-14 h-14 rounded-full flex items-center justify-center shrink-0 hover:bg-primary/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed absolute right-1 top-1"
              >
                <Send className="w-5 h-5 ml-1" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
