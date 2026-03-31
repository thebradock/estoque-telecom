"use client";

import { useEffect, useRef } from "react";
import ChatInput from "@/components/ai/ChatInput";
import ChatMessage from "@/components/ai/ChatMessage";
import { useChatStore } from "@/store/chatStore";

const suggestedQuestions = [
  "Por que isso afeta o mercado?",
  "Quais acoes sao impactadas?",
  "Isso afeta investimentos no Brasil?",
  "E momento de comprar ou vender?",
];

export default function ChatSidebar() {
  const messages = useChatStore((state) => state.messages);
  const context = useChatStore((state) => state.context);
  const isLoading = useChatStore((state) => state.isLoading);
  const sendMessage = useChatStore((state) => state.sendMessage);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  return (
    <aside className="sticky top-0 flex h-screen w-[380px] shrink-0 flex-col overflow-y-auto border-l border-[#1e2130] bg-[#0d1117] text-white">
      <div className="border-b border-white/10 px-5 py-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-[#3b82f6]" />
            <h2 className="text-lg font-semibold">Analista IA</h2>
          </div>
          <p className="mt-1 truncate text-sm text-gray-400">
            {context?.articleTitle || "Nenhuma noticia selecionada"}
          </p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4">
        {messages.length === 0 ? (
          <div className="space-y-5">
            <div className="rounded-2xl border border-white/10 bg-[#0f1117] p-4 text-sm leading-6 text-gray-300">
              Faca perguntas sobre a noticia atual e eu respondo com foco nos
              impactos para o investidor brasileiro.
            </div>

            <div className="flex flex-wrap gap-2">
              {suggestedQuestions.map((question) => (
                <button
                  key={question}
                  type="button"
                  onClick={() => void sendMessage(question)}
                  className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-2 text-left text-sm text-gray-200 transition-colors hover:border-[#3b82f6] hover:text-white"
                >
                  {question}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((message) => (
              <ChatMessage key={message.id} message={message} />
            ))}
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="mt-auto border-t border-white/10 bg-[#0d1117] p-4">
        <ChatInput />
      </div>
    </aside>
  );
}
