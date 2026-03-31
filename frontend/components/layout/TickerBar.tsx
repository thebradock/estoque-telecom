"use client";

import { useEffect, useState } from "react";
import type { MarketQuote } from "@/types";

function formatPrice(value: number) {
  return new Intl.NumberFormat("pt-BR", {
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
  }).format(value);
}

function formatChange(value: number) {
  const signal = value >= 0 ? "+" : "";
  return `${signal}${value.toFixed(2)}`;
}

function formatPercent(value: number) {
  const signal = value >= 0 ? "+" : "";
  return `${signal}${value.toFixed(2)}%`;
}

export default function TickerBar() {
  const [quotes, setQuotes] = useState<MarketQuote[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function loadQuotes() {
      try {
        const response = await fetch("/api/cotacoes");
        const data = (await response.json()) as MarketQuote[];

        if (isMounted) {
          setQuotes(data);
        }
      } catch {
        if (isMounted) {
          setQuotes([]);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void loadQuotes();
    const intervalId = window.setInterval(() => {
      void loadQuotes();
    }, 60000);

    return () => {
      isMounted = false;
      window.clearInterval(intervalId);
    };
  }, []);

  return (
    <div className="border-b border-white/5 bg-[#1a1d27] py-1.5">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-5 px-4 text-[12px]">
        {isLoading ? (
          <span className="text-gray-300">Carregando...</span>
        ) : (
          quotes.map((quote) => {
            const isPositive = quote.change >= 0;

            return (
              <div
                key={quote.symbol}
                className="flex items-center gap-2 whitespace-nowrap"
              >
                <span className="font-semibold text-white">{quote.symbol}</span>
                <span className="text-gray-300">{formatPrice(quote.price)}</span>
                <span className={isPositive ? "text-[#22c55e]" : "text-[#ef4444]"}>
                  {formatChange(quote.change)} ({formatPercent(quote.changePercent)})
                </span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
