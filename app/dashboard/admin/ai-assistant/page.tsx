
"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bot,
  Send,
  User,
  Sparkles,
  Loader2,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";

import { useJwt } from "@/providers/JwtProvider";
import { apiFetch } from "@/lib/api-fetch";
import { redirectToSignIn } from "@/lib/auth-redirect";

interface ChatMessage {
  id: number;
  role: "user" | "assistant";
  content: string;
}

interface AdminAIResponse {
  success: boolean;
  message: string;
  data?: {
    answer: string;
    analyticsGeneratedAt: string;
  };
}

const suggestions = [
  "Give me a complete overview of my GreenBasket platform.",
  "How many users, customers, and store managers do we have?",
  "Show me the current store and product statistics.",
  "What is the total revenue from paid orders?",
  "Give me an overview of order and payment statuses.",
  "Which areas of the platform need attention?",
];

const initialMessage = `Hello, Admin! 👋

Welcome to GreenBasket Admin AI.

I can help you understand your platform's business analytics, including:

• Users and store managers
• Stores and categories
• Products and stock
• Orders and payment statistics
• Paid order revenue

Ask me anything about your GreenBasket platform!`;

export default function AdminAIAssistantPage() {
  const router = useRouter();
  const { accessToken, isTokenLoading } = useJwt();

  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: 1, role: "assistant", content: initialMessage },
  ]);

  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [analyticsGeneratedAt, setAnalyticsGeneratedAt] =
    useState<string | null>(null);
  const [error, setError] = useState("");

  const [displayedMessages, setDisplayedMessages] = useState<
    Record<number, string>
  >({});

  const bottomRef = useRef<HTMLDivElement>(null);
  const messageIdRef = useRef(2);
  const animatedMessageIdRef = useRef<number | null>(null);

  // Authentication
  useEffect(() => {
    if (!isTokenLoading && !accessToken) {
      redirectToSignIn(router, "/dashboard/admin/ai-assistant");
    }
  }, [isTokenLoading, accessToken, router]);

  // ChatGPT-like word-by-word typing animation
  useEffect(() => {
    const latestAssistantMessage = [...messages]
      .reverse()
      .find((message) => message.role === "assistant");

    if (!latestAssistantMessage) return;

    const { id, content } = latestAssistantMessage;

    if (animatedMessageIdRef.current === id) return;

    animatedMessageIdRef.current = id;

    const words = content.match(/\S+\s*/g) ?? [];
    let index = 0;

    setDisplayedMessages((previous) => ({
      ...previous,
      [id]: "",
    }));

    const interval = window.setInterval(() => {
      index = Math.min(index + 1, words.length);

      setDisplayedMessages((previous) => ({
        ...previous,
        [id]: words.slice(0, index).join(""),
      }));

      if (index >= words.length) {
        window.clearInterval(interval);
      }
    }, 45);

    return () => window.clearInterval(interval);
  }, [messages]);

  // Smooth scrolling
  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages, isSending, displayedMessages]);

  // Send message
  const sendMessage = async (messageText: string = input) => {
    const message = messageText.trim();

    if (!message || isSending || message.length > 2000) return;

    if (!accessToken) {
      redirectToSignIn(router, "/dashboard/admin/ai-assistant");
      return;
    }

    const userMessage: ChatMessage = {
      id: messageIdRef.current++,
      role: "user",
      content: message,
    };

    setMessages((previous) => [...previous, userMessage]);
    setInput("");
    setError("");
    setIsSending(true);

    try {
      const response = await apiFetch("/api/admin/ai/chat", {
        method: "POST",
        accessToken,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message }),
      });

      const result: AdminAIResponse = await response.json();

      if (!response.ok || !result.success || !result.data) {
        throw new Error(
          result.message || "Failed to get Admin AI response.",
        );
      }

      const assistantMessage: ChatMessage = {
        id: messageIdRef.current++,
        role: "assistant",
        content: result.data.answer,
      };

      setMessages((previous) => [...previous, assistantMessage]);
      setAnalyticsGeneratedAt(result.data.analyticsGeneratedAt);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setIsSending(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void sendMessage();
  };

  // Reset chat
  const handleReset = () => {
    const newId = messageIdRef.current++;

    setMessages([
      {
        id: newId,
        role: "assistant",
        content: initialMessage,
      },
    ]);

    setDisplayedMessages({});
    animatedMessageIdRef.current = null;

    setAnalyticsGeneratedAt(null);
    setError("");
    setInput("");
  };

  if (isTokenLoading || !accessToken) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-violet-600" />
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 dark:bg-slate-950 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">

        {/* Header */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-600 text-white shadow-lg">
              <Bot size={26} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                Admin AI Assistant
              </h1>

              <p className="text-sm text-slate-500 dark:text-slate-400">
                Your GreenBasket business analytics assistant
              </p>
            </div>
          </div>

          <button
            onClick={handleReset}
            disabled={isSending}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <RefreshCw size={16} />
            New Chat
          </button>
        </div>

        {/* Chat container */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">

          {/* Chat header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-green-500" />

              <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                Admin Analytics Assistant
              </span>
            </div>

            <span className="flex items-center gap-1.5 text-xs text-slate-500">
              <ShieldCheck size={14} />
              Admin access only
            </span>
          </div>

          {/* Messages */}
          <div className="h-125 space-y-6 overflow-y-auto p-4 sm:p-6">
            {messages.map((message) => {
              const isAssistant = message.role === "assistant";

              const visibleContent = isAssistant
                ? displayedMessages[message.id] ?? message.content
                : message.content;

              const isTyping =
                isAssistant && visibleContent.length < message.content.length;

              return (
                <div
                  key={message.id}
                  className={`flex gap-3 ${
                    isAssistant ? "flex-row" : "flex-row-reverse"
                  }`}
                >
                  {/* Avatar */}
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                      !isAssistant
                        ? "bg-slate-800 text-white dark:bg-slate-700"
                        : "bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-400"
                    }`}
                  >
                    {isAssistant ? <Bot size={20} /> : <User size={19} />}
                  </div>

                  {/* Message */}
                  <div
                    className={`max-w-[85%] whitespace-pre-wrap wrap-break-word rounded-2xl px-4 py-3 text-sm leading-7 sm:max-w-[75%] ${
                      !isAssistant
                        ? "rounded-tr-sm bg-violet-600 text-white"
                        : "rounded-tl-sm bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-100"
                    }`}
                  >
                    {visibleContent}

                    {isTyping && (
                      <span className="ml-1 inline-block h-4 w-0.5 translate-y-0.75 animate-pulse bg-violet-500" />
                    )}
                  </div>
                </div>
              );
            })}

            {/* Thinking animation */}
            {isSending && (
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-400">
                  <Bot size={20} />
                </div>

                <div className="flex items-center gap-3 rounded-2xl rounded-tl-sm bg-slate-100 px-4 py-3 text-sm text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  <span>Thinking</span>

                  <span className="flex items-center gap-1">
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-violet-600 animation-delay:[-0.3s]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-violet-600 animation-delay:[-0.15s]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-violet-600" />
                  </span>
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Analytics timestamp */}
          {analyticsGeneratedAt && (
            <div className="border-t border-slate-100 px-5 py-2 dark:border-slate-800">
              <p className="text-xs text-slate-500">
                Analytics generated:{" "}
                {new Date(analyticsGeneratedAt).toLocaleString()}
              </p>
            </div>
          )}

          {/* Suggestions */}
          {messages.length === 1 && (
            <div className="border-t border-slate-100 px-4 py-4 dark:border-slate-800">
              <p className="mb-3 flex items-center gap-2 text-xs font-semibold text-slate-500">
                <Sparkles size={14} />
                TRY ASKING
              </p>

              <div className="flex flex-wrap gap-2">
                {suggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    disabled={isSending}
                    onClick={() => void sendMessage(suggestion)}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-left text-xs text-slate-600 transition hover:border-violet-500 hover:bg-violet-50 hover:text-violet-700 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-violet-950"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="mx-4 mb-3 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600 dark:bg-red-950/30 dark:text-red-400">
              {error}
            </div>
          )}

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            className="border-t border-slate-200 p-4 dark:border-slate-800 sm:p-5"
          >
            <div className="flex items-end gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-2 focus-within:border-violet-500 dark:border-slate-700 dark:bg-slate-950">
              <textarea
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    void sendMessage();
                  }
                }}
                placeholder="Ask about users, stores, products, orders, revenue..."
                maxLength={2000}
                rows={2}
                disabled={isSending}
                className="max-h-32 min-h-12 flex-1 resize-none bg-transparent px-3 py-2 text-sm text-slate-800 outline-none placeholder:text-slate-400 dark:text-white"
              />

              <button
                type="submit"
                disabled={!input.trim() || isSending || input.length > 2000}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-600 text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Send message"
              >
                {isSending ? (
                  <Loader2 size={19} className="animate-spin" />
                ) : (
                  <Send size={19} />
                )}
              </button>
            </div>

            <p className="mt-2 text-center text-xs text-slate-400">
              Admin AI provides read-only business analytics. Verify important
              figures before making business decisions.
            </p>
          </form>
        </div>
      </div>
    </main>
  );
}
