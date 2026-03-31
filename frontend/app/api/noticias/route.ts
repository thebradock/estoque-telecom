import { NextResponse } from "next/server";
import type { NewsArticle } from "@/types";

export const revalidate = 300;

type NewsApiArticle = {
  title?: string | null;
  description?: string | null;
  content?: string | null;
  urlToImage?: string | null;
  url?: string | null;
  publishedAt?: string | null;
  source?: {
    name?: string | null;
  } | null;
};

type NewsCategory = NewsArticle["category"];

const NEWS_API_URL =
  "https://newsapi.org/v2/everything?q=mercado+financeiro+OR+economia+OR+bitcoin+OR+bolsa+de+valores&language=pt&sortBy=publishedAt&pageSize=30";

function inferCategory(title: string): NewsCategory {
  const normalizedTitle = title.toLowerCase();

  if (
    ["bitcoin", "crypto", "cripto", "ethereum"].some((keyword) =>
      normalizedTitle.includes(keyword),
    )
  ) {
    return "cripto";
  }

  if (
    ["bolsa", "ação", "ações", "ibovespa", "petrobras"].some((keyword) =>
      normalizedTitle.includes(keyword),
    )
  ) {
    return "acoes";
  }

  if (
    ["petróleo", "ouro", "commodities", "soja"].some((keyword) =>
      normalizedTitle.includes(keyword),
    )
  ) {
    return "commodities";
  }

  if (
    ["guerra", "geopolítica", "conflito", "tensão"].some((keyword) =>
      normalizedTitle.includes(keyword),
    )
  ) {
    return "geopolitica";
  }

  return "economia";
}

function createArticleId(url: string, index: number) {
  return Buffer.from(`${url}-${index}`).toString("base64url").slice(0, 24);
}

function mapArticle(article: NewsApiArticle, index: number): NewsArticle | null {
  const title = article.title?.trim();
  const url = article.url?.trim();

  if (!title || !url) {
    return null;
  }

  return {
    id: createArticleId(url, index),
    title,
    summary: article.description?.trim() || "Resumo indisponivel.",
    content: article.content?.trim() || article.description?.trim() || title,
    category: inferCategory(title),
    source: article.source?.name?.trim() || "Fonte desconhecida",
    url,
    imageUrl: article.urlToImage?.trim() || undefined,
    publishedAt: article.publishedAt || new Date().toISOString(),
  };
}

export async function GET(request: Request) {
  const apiKey = process.env.NEWS_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: "NEWS_API_KEY nao configurada." },
      { status: 500 },
    );
  }

  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");

  const response = await fetch(`${NEWS_API_URL}&apiKey=${apiKey}`, {
    next: { revalidate: 300 },
  });

  if (!response.ok) {
    return NextResponse.json(
      { error: "Falha ao buscar noticias na NewsAPI." },
      { status: response.status },
    );
  }

  const payload = (await response.json()) as { articles?: NewsApiArticle[] };
  const articles = (payload.articles || [])
    .map(mapArticle)
    .filter((article): article is NewsArticle => article !== null);

  const filteredArticles =
    category && category !== "todos"
      ? articles.filter((article) => article.category === category)
      : articles;

  return NextResponse.json(filteredArticles);
}
