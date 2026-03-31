import type { MarketQuote } from "@/types";

const mockQuotes: MarketQuote[] = [
  { symbol: "IBOV", name: "Ibovespa", price: 128450.32, change: 1120.45, changePercent: 0.88 },
  { symbol: "BTC", name: "Bitcoin", price: 68245.1, change: -945.8, changePercent: -1.37 },
  { symbol: "S&P500", name: "S&P 500", price: 5187.24, change: 18.43, changePercent: 0.36 },
  { symbol: "EUR/USD", name: "Euro/Dolar", price: 1.09, change: -0.01, changePercent: -0.24 },
  { symbol: "WTI", name: "Petroleo WTI", price: 81.42, change: 1.14, changePercent: 1.42 },
  { symbol: "GOLD", name: "Ouro", price: 2164.7, change: 9.3, changePercent: 0.43 },
];

export async function getMockMarketQuotes(): Promise<MarketQuote[]> {
  return mockQuotes;
}

export async function getMarketQuotes(): Promise<MarketQuote[]> {
  return mockQuotes;
}
