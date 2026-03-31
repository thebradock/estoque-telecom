"use client";

import type { ChatMessage as ChatMessageType } from "@/types";

interface ChatMessageProps {
  message: ChatMessageType;
}

function formatTime(timestamp: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(timestamp));
}

export default function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === "user";

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div className={`max-w-[85%] ${isUser ? "items-end" : "items-start"} flex flex-col`}>
        <span className="mb-1 text-[11px] font-medium uppercase tracking-[0.2em] text-gray-500">
          {isUser ? "Voce" : "IA"}
        </span>
        <div
          className={`rounded-[12px] px-4 py-3 text-sm leading-6 ${
            isUser ? "bg-[#3b82f6] text-white" : "bg-[#1e2130] text-white"
          }`}
        >
          {message.content || " "}
        </div>
        <span className="mt-1 text-[11px] text-gray-500">
          {formatTime(message.timestamp)}
        </span>
      </div>
    </div>
  );
}
