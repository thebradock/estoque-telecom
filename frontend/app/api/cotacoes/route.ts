import { NextResponse } from "next/server";
import type { MarketQuote } from "@/types";

export const revalidate = 60;

type AlphaVantageExchangeRateResponse = {
  "Realtime Currency Exchange Rate"?: {
    "1. From_Currency Code"?: string;
    "5. Exchange Rate"?: string;
    "8. Bid Price"?: string;
    "9. Ask Price"?: string;
  };
};

const mockQuotes: MarketQuote[] = [
  {
    symbol: "IBOV",
    name: "Ibovespa",
    price: 128450.32,
    change: 1120.45,
    changePercent: 0.88,
  },
  {
    symbol: "S&P500",
    name: "S&P 500",
    price: 5187.24,
    change: 18.43,
    changePercent: 0.36,
  },
  {
    symbol: "WTI",
    name: "Petroleo WTI",
    price: 81.42,
    change: 1.14,
    changePercent: 1.42,
  },
  {
    symbol: "GOLD",
    name: "Ouro",
    price: 2164.7,
    change: 9.3,
    changePercent: 0.43,
  },
];

function buildForexUrl(fromCurrency: string, toCurrency: string, apiKey: string) {
  return `https://www.alphavantage.co/query?function=CURRENCY_EXCHANGE_RATE&from_currency=${fromCurrency}&to_currency=${toCurrency}&apikey=${apiKey}`;
}

async function fetchExchangeRate(
  fromCurrency: string,
  toCurrency: string,
  apiKey: string,
): Promise<number | null> {
  const response = await fetch(buildForexUrl(fromCurrency, toCurrency, apiKey), {
    next: { revalidate: 60 },
  });

  if (!response.ok) {
    return null;
  }

  const payload = (await response.json()) as AlphaVantageExchangeRateResponse;
  const exchangeRate =
    payload["Realtime Currency Exchange Rate"]?.["5. Exchange Rate"];

  if (!exchangeRate) {
    return null;
  }

  const parsedRate = Number.parseFloat(exchangeRate);
  return Number.isFinite(parsedRate) ? parsedRate : null;
}

function buildQuote(
  symbol: string,
  name: string,
  price: number,
  previousPrice: number,
): MarketQuote {
  const change = price - previousPrice;
  const changePercent = previousPrice === 0 ? 0 : (change / previousPrice) * 100;

  return {
    symbol,
    name,
    price,
    change,
    changePercent,
  };
}

export async function GET() {
  const apiKey = process.env.ALPHA_VANTAGE_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      [{ symbol: "EUR/USD", name: "Euro/Dolar", price: 1.09, change: -0.01, changePercent: -0.24 },
       { symbol: "BTC", name: "Bitcoin", price: 68245.1, change: -945.8, changePercent: -1.37 },
       ...mockQuotes],
      { status: 200 },
    );
  }

  const [eurUsdRate, btcRate] = await Promise.all([
    fetchExchangeRate("EUR", "USD", apiKey),
    fetchExchangeRate("BTC", "USD", apiKey),
  ]);

  const liveQuotes: MarketQuote[] = [
    buildQuote("EUR/USD", "Euro/Dolar", eurUsdRate ?? 1.09, 1.09),
    buildQuote("BTC", "Bitcoin", btcRate ?? 68245.1, 69190.9),
  ];

  return NextResponse.json([...mockQuotes, ...liveQuotes]);
}
