import type { NewsArticle } from "@/types";

const mockArticles: NewsArticle[] = [
  {
    id: "1",
    title: "Mercados aguardam nova leitura de inflacao global",
    summary: "Investidores monitoram juros e fluxo para ativos de risco.",
    content: "Conteudo completo ainda nao implementado.",
    category: "economia",
    source: "FinPulse",
    url: "#",
    imageUrl:
      "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=1200&q=80",
    publishedAt: new Date().toISOString(),
  },
  {
    id: "2",
    title: "Bitcoin oscila com aumento da aversao a risco",
    summary: "Criptoativos seguem sensiveis ao movimento do dolar.",
    content: "Conteudo completo ainda nao implementado.",
    category: "cripto",
    source: "FinPulse",
    url: "#",
    imageUrl:
      "https://images.unsplash.com/photo-1518546305927-5a555bb7020d?auto=format&fit=crop&w=1200&q=80",
    publishedAt: new Date().toISOString(),
  },
  {
    id: "3",
    title: "Petroleo sobe com tensoes em rotas estrategicas de energia",
    summary: "Contratos futuros avancam e sustentam o setor de commodities.",
    content: "Conteudo completo ainda nao implementado.",
    category: "commodities",
    source: "FinPulse",
    url: "#",
    imageUrl:
      "https://images.unsplash.com/photo-1473448912268-2022ce9509d8?auto=format&fit=crop&w=1200&q=80",
    publishedAt: new Date().toISOString(),
  },
  {
    id: "4",
    title: "Acoes de bancos lideram alta com revisao de expectativas",
    summary: "Indice local ganha forca com fluxo institucional e melhora do humor externo.",
    content: "Conteudo completo ainda nao implementado.",
    category: "acoes",
    source: "FinPulse",
    url: "#",
    imageUrl:
      "https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?auto=format&fit=crop&w=1200&q=80",
    publishedAt: new Date().toISOString(),
  },
  {
    id: "5",
    title: "Blocos economicos reavaliam sancoes e impacto sobre cadeias globais",
    summary: "Mercado precifica risco geopolitico em moedas, energia e transporte.",
    content: "Conteudo completo ainda nao implementado.",
    category: "geopolitica",
    source: "FinPulse",
    url: "#",
    publishedAt: new Date().toISOString(),
  },
];

export async function getMockNewsArticles(): Promise<NewsArticle[]> {
  return mockArticles;
}

export async function getNewsArticles(): Promise<NewsArticle[]> {
  return mockArticles;
}
