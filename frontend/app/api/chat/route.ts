import { NextResponse } from "next/server";
import type { MessageParam } from "@anthropic-ai/sdk/resources/messages";
import { getAnthropicClient } from "@/lib/anthropic";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface ChatRequestBody {
  messages?: Array<{
    id?: string;
    role?: "user" | "assistant";
    content?: string;
    timestamp?: string;
  }>;
  articleTitle?: string;
  articleSummary?: string;
  category?: string;
}

function buildSystemPrompt({
  articleTitle,
  articleSummary,
  category,
}: {
  articleTitle: string;
  articleSummary: string;
  category: string;
}) {
  return `Você é um analista financeiro experiente e didático.
O usuário está lendo a seguinte notícia: ${articleTitle}.
Categoria: ${category}.
Resumo: ${articleSummary}.
Responda sempre em português brasileiro, de forma clara e objetiva.
Foque nos impactos práticos para o investidor brasileiro.
Seja conciso — máximo 3 parágrafos por resposta.`;
}

function normalizeMessages(messages: ChatRequestBody["messages"]): MessageParam[] {
  if (!Array.isArray(messages)) {
    return [];
  }

  return messages
    .filter(
      (message): message is NonNullable<ChatRequestBody["messages"]>[number] =>
        Boolean(
          message &&
            (message.role === "user" || message.role === "assistant") &&
            typeof message.content === "string" &&
            message.content.trim(),
        ),
    )
    .map((message) => ({
      role: message.role!,
      content: message.content!.trim(),
    }));
}

function sseChunk(
  encoder: TextEncoder,
  event: "text" | "done" | "error",
  payload: string | Record<string, string>,
) {
  const data =
    typeof payload === "string" ? payload : JSON.stringify(payload);

  return encoder.encode(`event: ${event}\ndata: ${data}\n\n`);
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ChatRequestBody;
    const articleTitle = body.articleTitle?.trim();
    const articleSummary = body.articleSummary?.trim();
    const category = body.category?.trim();
    const messages = normalizeMessages(body.messages);

    if (!articleTitle || !articleSummary || !category) {
      return NextResponse.json(
        {
          error:
            "Campos obrigatórios ausentes: articleTitle, articleSummary e category.",
        },
        { status: 400 },
      );
    }

    if (messages.length === 0) {
      return NextResponse.json(
        {
          error: "Envie ao menos uma mensagem válida no histórico.",
        },
        { status: 400 },
      );
    }

    const client = getAnthropicClient();

    if (!client) {
      return NextResponse.json(
        {
          error: "ANTHROPIC_API_KEY não configurada no ambiente.",
        },
        { status: 500 },
      );
    }

    const system = buildSystemPrompt({
      articleTitle,
      articleSummary,
      category,
    });

    const encoder = new TextEncoder();
    let streamRef: ReturnType<typeof client.messages.stream> | null = null;

    const readableStream = new ReadableStream({
      async start(controller) {
        try {
          streamRef = client.messages.stream({
            model:
              process.env.ANTHROPIC_MODEL ?? "claude-sonnet-4-5-20250929",
            max_tokens: 1024,
            system,
            messages,
          });

          request.signal.addEventListener("abort", () => {
            streamRef?.abort();
            controller.close();
          });

          streamRef.on("text", (textDelta) => {
            controller.enqueue(
              sseChunk(encoder, "text", {
                text: textDelta,
              }),
            );
          });

          streamRef.on("error", (error) => {
            controller.enqueue(
              sseChunk(encoder, "error", {
                message: error.message || "Erro ao gerar resposta.",
              }),
            );
            controller.close();
          });

          streamRef.on("end", () => {
            controller.enqueue(sseChunk(encoder, "done", "[DONE]"));
            controller.close();
          });

          await streamRef.done();
        } catch (error) {
          const message =
            error instanceof Error
              ? error.message
              : "Falha inesperada ao processar o chat.";

          controller.enqueue(
            sseChunk(encoder, "error", {
              message,
            }),
          );
          controller.close();
        }
      },
      cancel() {
        streamRef?.abort();
      },
    });

    return new Response(readableStream, {
      headers: {
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
        "Content-Type": "text/event-stream; charset=utf-8",
      },
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Body JSON inválido.";

    return NextResponse.json(
      {
        error: message,
      },
      { status: 400 },
    );
  }
}
