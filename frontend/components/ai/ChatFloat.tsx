"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useChatStore } from "@/store/chatStore";

const suggestedQuestions = [
  "Por que isso afeta o mercado?",
  "Impacto no Brasil?",
  "E hora de investir?",
];

function formatTime(timestamp: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(timestamp));
}

export default function ChatFloat() {
  const [input, setInput] = useState("");
  const messages = useChatStore((state) => state.messages);
  const context = useChatStore((state) => state.context);
  const isOpen = useChatStore((state) => state.isOpen);
  const isLoading = useChatStore((state) => state.isLoading);
  const sendMessage = useChatStore((state) => state.sendMessage);
  const toggleChat = useChatStore((state) => state.toggleChat);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const contextPreview = useMemo(() => {
    if (!context?.articleTitle) {
      return null;
    }

    return context.articleTitle.length > 40
      ? `${context.articleTitle.slice(0, 40)}...`
      : context.articleTitle;
  }, [context?.articleTitle]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading, isOpen]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedInput = input.trim();

    if (!trimmedInput || isLoading) {
      return;
    }

    setInput("");
    await sendMessage(trimmedInput);
  }

  return (
    <>
      <style>{`
        @keyframes chat-float-in {
          from {
            opacity: 0;
            transform: translateY(12px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>

      {!isOpen ? (
        <button
          type="button"
          onClick={toggleChat}
          aria-label="Abrir chat da IA"
          className={`fixed bottom-6 right-6 z-[70] inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#3b82f6] text-sm font-semibold text-white shadow-[0_8px_24px_rgba(0,0,0,0.25)] transition-transform hover:scale-105 ${
            context ? "animate-pulse" : ""
          }`}
        >
          IA
        </button>
      ) : (
        <div
          className="fixed bottom-[90px] right-6 z-[70] flex h-[480px] w-[360px] flex-col overflow-hidden rounded-2xl border border-[#1e2130] bg-[#0d1117] shadow-[0_8px_32px_rgba(0,0,0,0.4)]"
          style={{ animation: "chat-float-in 180ms ease-out" }}
        >
          <div className="flex items-start justify-between gap-4 border-b border-[#1e2130] bg-[#0f1117] px-4 py-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-[#3b82f6]" />
                <h2 className="text-sm font-semibold text-white">Analista IA</h2>
              </div>
              {contextPreview ? (
                <p className="mt-1 truncate text-xs text-gray-400">
                  Analisando: {contextPreview}
                </p>
              ) : null}
            </div>

            <button
              type="button"
              onClick={toggleChat}
              className="rounded-md px-2 py-1 text-sm text-gray-400 transition-colors hover:text-white"
              aria-label="Fechar chat"
            >
              X
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-4">
            {messages.length === 0 ? (
              <div className="space-y-3">
                {suggestedQuestions.map((question) => (
                  <button
                    key={question}
                    type="button"
                    onClick={() => void sendMessage(question)}
                    className="block w-full rounded-full border border-white/10 bg-white/[0.04] px-3 py-2 text-left text-sm text-gray-200 transition-colors hover:border-[#3b82f6] hover:text-white"
                  >
                    {question}
                  </button>
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {messages.map((message) => {
                  const isUser = message.role === "user";

                  return (
                    <div
                      key={message.id}
                      className={`flex ${isUser ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[85%] ${
                          isUser ? "items-end" : "items-start"
                        } flex flex-col`}
                      >
                        <span className="mb-1 text-[11px] uppercase tracking-[0.2em] text-gray-500">
                          {isUser ? "Voce" : "IA"}
                        </span>
                        <div
                          className={`rounded-xl px-4 py-3 text-sm leading-6 ${
                            isUser
                              ? "bg-[#3b82f6] text-white"
                              : "bg-[#1a1d27] text-white"
                          }`}
                        >
                          {message.content}
                        </div>
                        <span className="mt-1 text-[11px] text-gray-500">
                          {formatTime(message.timestamp)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {isLoading ? (
              <div className="mt-4 flex justify-start">
                <div className="rounded-xl bg-[#1a1d27] px-4 py-3">
                  <div className="flex items-center gap-1">
                    <span className="h-2 w-2 animate-bounce rounded-full bg-gray-400 [animation-delay:-0.2s]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-gray-400 [animation-delay:-0.1s]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-gray-400" />
                  </div>
                </div>
              </div>
            ) : null}

            <div ref={bottomRef} />
          </div>

          <div className="border-t border-[#1e2130] p-3">
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 rounded-2xl bg-[#1a1d27] p-2"
            >
              <input
                type="text"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Pergunte sobre esta noticia..."
                disabled={isLoading}
                className="flex-1 bg-transparent px-3 py-2 text-sm text-white outline-none placeholder:text-gray-500 disabled:cursor-not-allowed disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={isLoading || !input.trim()}
                className="rounded-xl bg-[#3b82f6] px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Enviar
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
