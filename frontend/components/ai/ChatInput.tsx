"use client";

import { useState } from "react";
import { useChatStore } from "@/store/chatStore";

export default function ChatInput() {
  const [input, setInput] = useState("");
  const isLoading = useChatStore((state) => state.isLoading);
  const sendMessage = useChatStore((state) => state.sendMessage);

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
    <form
      onSubmit={handleSubmit}
      className="flex items-center gap-2 rounded-2xl border border-white/10 bg-[#0f1117] p-2"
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
        className="inline-flex min-w-[92px] items-center justify-center rounded-xl bg-[#3b82f6] px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isLoading ? (
          <span className="flex items-center gap-2">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
            <span>Enviando</span>
          </span>
        ) : (
          "Enviar"
        )}
      </button>
    </form>
  );
}
