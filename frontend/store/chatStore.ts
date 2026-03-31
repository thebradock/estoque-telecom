"use client";

import { create } from "zustand";
import type { ChatContext, ChatMessage } from "@/types";

interface ChatStore {
  messages: ChatMessage[];
  isLoading: boolean;
  context: ChatContext | null;
  isOpen: boolean;
  setContext: (context: ChatContext) => void;
  addMessage: (message: ChatMessage) => void;
  setLoading: (loading: boolean) => void;
  toggleChat: () => void;
  clearMessages: () => void;
  sendMessage: (content: string) => Promise<void>;
}

function createMessageId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function createMessage(
  role: ChatMessage["role"],
  content: string,
): ChatMessage {
  return {
    id: createMessageId(),
    role,
    content,
    timestamp: new Date().toISOString(),
  };
}

function parseSseEvents(chunk: string) {
  return chunk
    .split("\n\n")
    .map((eventBlock) => eventBlock.trim())
    .filter(Boolean)
    .map((eventBlock) => {
      const lines = eventBlock.split("\n");
      const event =
        lines.find((line) => line.startsWith("event:"))?.slice(6).trim() ??
        "message";
      const data = lines
        .filter((line) => line.startsWith("data:"))
        .map((line) => line.slice(5).trim())
        .join("\n");

      return { event, data };
    });
}

export const useChatStore = create<ChatStore>((set, get) => ({
  messages: [],
  isLoading: false,
  context: null,
  isOpen: false,

  setContext: (context) => set({ context }),

  addMessage: (message) =>
    set((state) => ({
      messages: [...state.messages, message],
    })),

  setLoading: (loading) => set({ isLoading: loading }),

  toggleChat: () =>
    set((state) => ({
      isOpen: !state.isOpen,
    })),

  clearMessages: () => set({ messages: [] }),

  sendMessage: async (content) => {
    const trimmedContent = content.trim();
    const { context, messages } = get();

    if (!trimmedContent || !context) {
      return;
    }

    const userMessage = createMessage("user", trimmedContent);
    const assistantMessage = createMessage("assistant", "");

    set((state) => ({
      messages: [...state.messages, userMessage, assistantMessage],
      isLoading: true,
      isOpen: true,
    }));

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: [...messages, userMessage],
          articleTitle: context.articleTitle,
          articleSummary: context.articleSummary,
          category: context.category,
        }),
      });

      if (!response.ok) {
        const errorPayload = (await response.json().catch(() => null)) as
          | { error?: string }
          | null;

        throw new Error(
          errorPayload?.error || "Falha ao enviar mensagem para o chat.",
        );
      }

      if (!response.body) {
        throw new Error("A resposta do chat nao retornou stream.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let assistantContent = "";

      while (true) {
        const { done, value } = await reader.read();

        if (done) {
          break;
        }

        buffer += decoder.decode(value, { stream: true });
        const eventBlocks = buffer.split("\n\n");
        buffer = eventBlocks.pop() ?? "";

        for (const eventBlock of eventBlocks) {
          const events = parseSseEvents(eventBlock);

          for (const eventData of events) {
            if (eventData.event === "text") {
              const payload = JSON.parse(eventData.data) as { text?: string };
              assistantContent += payload.text ?? "";

              set((state) => ({
                messages: state.messages.map((message) =>
                  message.id === assistantMessage.id
                    ? { ...message, content: assistantContent }
                    : message,
                ),
              }));
            }

            if (eventData.event === "error") {
              const payload = JSON.parse(eventData.data) as { message?: string };
              throw new Error(payload.message || "Erro ao processar resposta.");
            }
          }
        }
      }

      if (buffer.trim()) {
        const events = parseSseEvents(buffer);

        for (const eventData of events) {
          if (eventData.event === "text") {
            const payload = JSON.parse(eventData.data) as { text?: string };
            assistantContent += payload.text ?? "";
          }
        }

        set((state) => ({
          messages: state.messages.map((message) =>
            message.id === assistantMessage.id
              ? { ...message, content: assistantContent }
              : message,
          ),
        }));
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Erro inesperado ao enviar mensagem.";

      set((state) => ({
        messages: state.messages.map((message) =>
          message.id === assistantMessage.id
            ? {
                ...message,
                content: `Erro: ${errorMessage}`,
              }
            : message,
        ),
      }));
    } finally {
      set({ isLoading: false });
    }
  },
}));
