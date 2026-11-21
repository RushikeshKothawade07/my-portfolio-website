"use client";

import { useState, useRef, useEffect } from "react";
import {
  Sparkles,
  X,
  Send,
  Trash2,
  Bot,
  User,
  Loader2,
} from "lucide-react";
import { ChatMessage } from "../../lib/types";
import { sendChatMessage } from "../../lib/api";

const SUGGESTED_PROMPTS = [
  "What did Rushikesh build at Deloitte?",
  "How does BidCraft's multi-agent RAG work?",
  "Tell me about AgentOps and FastAPI optimization.",
  "What open-source AI projects has he built?",
  "What is his core technical stack?",
  "Education and GATE DA 2024 Rank",
  "Why consider Rushikesh for an AI Engineer role?",
];

interface AskRushikeshModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpen: () => void;
}

// Highly readable formatted message renderer
function FormattedMessage({ text }: { text: string }) {
  const lines = text.split("\n");

  return (
    <div className="space-y-3 text-[16px] sm:text-[17.5px] leading-relaxed font-sans text-[#FFFFFF]">
      {lines.map((line, idx) => {
        if (!line.trim()) return <div key={idx} className="h-1.5" />;

        // List item
        if (line.trim().startsWith("- ") || line.trim().startsWith("• ")) {
          const itemText = line.trim().substring(2);
          return (
            <div key={idx} className="flex items-start space-x-2.5 pl-1">
              <span className="text-[#B8F36B] font-bold text-xl leading-tight mt-0.5">•</span>
              <span className="text-[#FFFFFF]">{renderInlineMarkdown(itemText)}</span>
            </div>
          );
        }

        // Regular paragraph
        return <p key={idx} className="text-[#FFFFFF]">{renderInlineMarkdown(line)}</p>;
      })}
    </div>
  );
}

function renderInlineMarkdown(str: string) {
  const parts = str.split(/(\*\*.*?\*\*|`.*?`)/g);

  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="font-bold text-[#FFFFFF]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={i}
          className="font-mono text-sm px-2 py-0.5 rounded bg-[#0C0D0C] border border-[#2B302B] text-[#B8F36B] font-semibold"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}

export function AskRushikeshModal({
  isOpen,
  onClose,
  onOpen,
}: AskRushikeshModalProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Hello! I am Rushikesh Kothawade's AI Copilot.\n\nAsk me about his enterprise platforms at Deloitte (**BidCraft**, **AgentOps**), multi-agent architectures (**LangGraph**), hybrid RAG pipelines, or open-source projects (**Autonomous SRE**, **SQLMind**).",
      timestamp: "Just now",
      provider: "Gemini 2.5 Flash (Live LLM)",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const handleSend = async (messageText?: string) => {
    const textToSend = messageText || input;
    if (!textToSend.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: textToSend.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!messageText) setInput("");
    setLoading(true);

    try {
      const historyPayload = messages
        .filter((m) => m.id !== "welcome")
        .map((m) => ({ role: m.role, content: m.content }));

      const res = await sendChatMessage(userMsg.content, historyPayload);

      const assistantMsg: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: "assistant",
        content: res.reply,
        provider: res.provider,
        sources: res.sources,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: unknown) {
      const errorMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        role: "assistant",
        content: err instanceof Error
          ? `I couldn't reach the AI service: ${err.message}`
          : "I encountered an error querying the assistant. Please try again.",
        timestamp: "Error",
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setMessages([
      {
        id: "welcome-cleared",
        role: "assistant",
        content:
          "Conversation cleared. How can I assist you with Rushikesh's professional experience or projects today?",
        timestamp: "Just now",
        provider: "gemini-2.5-flash (Live LLM)",
      },
    ]);
  };

  return (
    <>
      {/* Floating Bottom-Right Launcher (when closed) */}
      {!isOpen && (
        <button
          onClick={onOpen}
          className="fixed bottom-6 right-6 z-40 flex items-center space-x-3 px-5 py-3.5 rounded-full bg-[#141614] text-[#FFFFFF] border border-[#2B302B] hover:border-[#B8F36B] shadow-2xl hover:scale-105 active:scale-95 transition-all group"
          aria-label="Open Ask Rushikesh AI Assistant"
        >
          <div className="relative">
            <span className="animate-ping absolute inline-flex h-3 w-3 rounded-full bg-[#B8F36B] opacity-75"></span>
            <Sparkles className="w-4 h-4 text-[#B8F36B]" />
          </div>
          <span className="text-sm font-mono font-bold tracking-tight">
            Ask Rushikesh <span className="text-[#B8F36B]">AI</span>
          </span>
        </button>
      )}

      {/* Floating Chat Modal Panel */}
      {isOpen && (
        <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 w-[calc(100vw-32px)] sm:w-[520px] h-[640px] max-h-[88vh] flex flex-col rounded-3xl bg-[#121312] border border-[#262A26] shadow-2xl shadow-black/90 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-[#232723] bg-[#161816] flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2.5 rounded-xl bg-[#0C0D0C] border border-[#262A26] text-[#B8F36B]">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <h3 className="text-base font-bold text-[#FFFFFF]">
                    Ask Rushikesh
                  </h3>
                  <span className="text-xs font-mono px-2 py-0.5 rounded bg-[#222622] text-[#B8F36B] font-bold">
                    Copilot
                  </span>
                </div>
                <div className="text-xs font-mono text-[#9CA3AF] flex items-center space-x-1.5 mt-0.5">
                  <span className="w-2 h-2 rounded-full bg-[#B8F36B]"></span>
                  <span>Live Grounded LLM</span>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-1">
              <button
                onClick={handleClear}
                className="p-2 rounded-lg text-[#9CA3AF] hover:text-[#FFFFFF] hover:bg-[#222622] transition-colors"
                title="Clear conversation"
                aria-label="Clear conversation"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <button
                onClick={onClose}
                className="p-2 rounded-lg text-[#9CA3AF] hover:text-[#FFFFFF] hover:bg-[#222622] transition-colors"
                title="Close chat"
                aria-label="Close chat"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            {messages.map((msg) => {
              const isAssistant = msg.role === "assistant";
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isAssistant ? "items-start" : "items-end"}`}
                >
                  <div className="flex items-center space-x-2 mb-1.5 px-1">
                    <span className="text-xs font-mono text-[#9CA3AF] font-semibold">
                      {isAssistant ? "Rushikesh AI" : "You"}
                    </span>
                    <span className="text-[11px] font-mono text-[#6B7280]">
                      • {msg.timestamp}
                    </span>
                  </div>

                  <div
                    className={`max-w-[92%] p-4 sm:p-5 rounded-2xl shadow-md ${
                      isAssistant
                        ? "bg-[#181A18] border border-[#2B302B] text-[#F3F4F6]"
                        : "bg-[#B8F36B] text-[#000000] font-semibold"
                    }`}
                  >
                    {isAssistant ? (
                      <FormattedMessage text={msg.content} />
                    ) : (
                      <div className="text-[16px] sm:text-[17.5px] leading-relaxed font-sans text-[#000000] font-bold">
                        {msg.content}
                      </div>
                    )}

                    {/* Provider & Sources Badges */}
                    {isAssistant && (
                      <div className="mt-3.5 pt-2.5 border-t border-[#262B26] flex flex-wrap gap-2 items-center justify-between text-xs font-mono">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {msg.provider && (
                            <span className="px-2 py-0.5 rounded bg-[#1C261C] text-[#B8F36B] border border-[#2B302B] font-semibold flex items-center gap-1">
                              <Sparkles className="w-3 h-3 text-[#B8F36B]" />
                              {msg.provider}
                            </span>
                          )}
                          {msg.sources && msg.sources.map((s, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-0.5 rounded bg-[#0C0D0C] text-[#9CA3AF] border border-[#2B302B]"
                            >
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {loading && (
              <div className="flex flex-col space-y-2 p-4 rounded-2xl bg-[#181A18] border border-[#2B302B] max-w-[92%] shadow-lg">
                <div className="flex items-center space-x-2.5">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#B8F36B] opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#B8F36B]"></span>
                  </span>
                  <span className="text-xs font-mono font-bold text-[#B8F36B] uppercase tracking-wider">
                    Generating response with Gemini 2.5 Flash...
                  </span>
                </div>
                <p className="text-xs font-mono text-[#9CA3AF] pl-5">
                  Grounding against Deloitte platforms, LangGraph DAGs, and knowledge base
                </p>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Suggested Quick Prompts */}
          <div className="px-4 py-3 border-t border-[#232723] bg-[#161816] overflow-x-auto no-scrollbar">
            <div className="flex space-x-2 w-max">
              {SUGGESTED_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => handleSend(prompt)}
                  disabled={loading}
                  className="px-3.5 py-1.5 rounded-full bg-[#121312] hover:bg-[#222622] border border-[#2B302B] text-xs sm:text-sm font-sans font-medium text-[#F3F4F6] hover:text-[#B8F36B] hover:border-[#B8F36B]/50 transition-colors whitespace-nowrap shadow-sm"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          {/* Input Box */}
          <div className="p-4 border-t border-[#232723] bg-[#161816]">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-center space-x-2.5"
            >
              <input
                type="text"
                placeholder="Ask about systems, LangGraph, RAG, BidCraft..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={loading}
                className="flex-1 px-4 py-3 rounded-xl bg-[#0C0D0C] border border-[#262A26] text-base text-[#FFFFFF] placeholder-[#9CA3AF] focus:outline-none focus:border-[#B8F36B]"
              />
              <button
                type="submit"
                disabled={!input.trim() || loading}
                className="p-3 rounded-xl bg-[#B8F36B] text-[#0C0D0C] disabled:opacity-40 hover:bg-[#CCFF80] transition-all"
                aria-label="Send message"
              >
                <Send className="w-5 h-5" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
