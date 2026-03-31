export interface NewsArticle {
  id: string;
  title: string;
  summary: string;
  content: string;
  category: "acoes" | "cripto" | "economia" | "commodities" | "geopolitica";
  source: string;
  url: string;
  imageUrl?: string;
  publishedAt: string;
}

export interface MarketQuote {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export interface ChatContext {
  articleId: string;
  articleTitle: string;
  articleSummary: string;
  category: string;
}
