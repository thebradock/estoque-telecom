"use client";

import { useEffect, useState } from "react";
import type { MarketQuote } from "@/types";

export default function MarketSidebar() {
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
    <aside className="rounded-xl border border-white/10 bg-white/[0.03] p-5">
      <h2 className="text-lg font-semibold text-white">Mercados</h2>
      <div className="mt-4 space-y-3">
        {isLoading ? (
          <p className="text-sm text-gray-400">Carregando...</p>
        ) : (
          quotes.map((quote) => (
            <div key={quote.symbol} className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-white">{quote.symbol}</p>
                <p className="text-xs text-gray-500">{quote.name}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-white">{quote.price.toFixed(2)}</p>
                <p
                  className={`text-xs ${
                    quote.change >= 0 ? "text-[#22c55e]" : "text-[#ef4444]"
                  }`}
                >
                  {quote.change >= 0 ? "+" : ""}
                  {quote.changePercent.toFixed(2)}%
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </aside>
  );
}
