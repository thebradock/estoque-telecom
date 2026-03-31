"use client";

import { useEffect } from "react";
import type { NewsArticle } from "@/types";
import { useChatStore } from "@/store/chatStore";

interface ArticlePageProps {
  params: {
    id: string;
  };
}

function formatPublishedAt(value: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "long",
    timeStyle: "short",
  }).format(new Date(value));
}

export default function ArticlePage({ params }: ArticlePageProps) {
  const setContext = useChatStore((state) => state.setContext);

  const mockArticle: NewsArticle = {
    id: params.id,
    title: "Petroleo, juros e dolar redesenham o humor do mercado brasileiro",
    summary:
      "Investidores acompanham a combinacao entre tensao geopolitica, curva de juros internacional e pressao cambial para recalibrar posicoes em acoes, commodities e renda fixa no Brasil.",
    content:
      "Os mercados iniciaram a sessao em clima de cautela depois de uma nova rodada de volatilidade nas materias-primas e nas taxas dos Treasuries americanos. A leitura predominante entre gestores e estrategistas e que o choque recente de precos de energia pode contaminar expectativas de inflacao em diversas economias, exigindo mais tempo de juros elevados no exterior. Para o investidor brasileiro, isso altera a percepcao de risco de forma ampla, porque afeta o fluxo para Bolsa, o custo de capital das empresas listadas e a precificacao de setores mais sensiveis ao ciclo global.\n\nNo mercado domestico, a combinacao entre dolar mais forte e reprecificacao da curva local favorece uma postura mais seletiva. Exportadoras ligadas a commodities tendem a ganhar tracao em cenarios de moeda americana apreciada e demanda externa resiliente, enquanto negocios dependentes de credito e consumo podem enfrentar um ambiente mais desafiador. Ao mesmo tempo, a renda fixa volta a chamar atencao, principalmente em vencimentos intermediarios e estrategias pos-fixadas, ja que o investidor passa a exigir premio maior para carregar risco em um ambiente de incerteza prolongada.\n\nAnalistas observam que o momento nao exige necessariamente uma reducao generalizada de risco, mas sim uma alocacao mais disciplinada, com maior peso em qualidade, geracao de caixa e diversificacao entre classes de ativos. A principal mensagem para o investidor brasileiro e que movimentos externos seguem ditando parte importante do curto prazo, mas as oportunidades continuam aparecendo em temas estruturais, como energia, infraestrutura, exportacao e ativos defensivos. Em um quadro como esse, entender o contexto da noticia e traduzir seus efeitos praticos sobre a carteira passa a ser tao importante quanto acompanhar a manchete em si.",
    category: "commodities",
    source: "FinPulse",
    url: `https://finpulse.local/noticia/${params.id}`,
    imageUrl:
      "https://images.unsplash.com/photo-1513828583688-c52646db42da?auto=format&fit=crop&w=1600&q=80",
    publishedAt: new Date().toISOString(),
  };

  useEffect(() => {
    setContext({
      articleId: mockArticle.id,
      articleTitle: mockArticle.title,
      articleSummary: mockArticle.summary,
      category: mockArticle.category,
    });
  }, [
    mockArticle.category,
    mockArticle.id,
    mockArticle.summary,
    mockArticle.title,
    setContext,
  ]);

  return (
    <main className="min-h-screen bg-[#0f1117] text-white">
      <div className="mx-auto flex justify-center px-6 py-10">
        <article className="w-full max-w-[800px]">
          <div
            className="h-[280px] w-full rounded-3xl bg-[#1a1d27] bg-cover bg-center md:h-[420px]"
            style={
              mockArticle.imageUrl
                ? { backgroundImage: `url(${mockArticle.imageUrl})` }
                : undefined
            }
          />

          <div className="mt-8">
            <span className="inline-flex rounded-full bg-[#3b82f6]/15 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.25em] text-[#60a5fa]">
              {mockArticle.category}
            </span>

            <h1 className="mt-5 text-4xl font-semibold leading-tight text-white md:text-5xl">
              {mockArticle.title}
            </h1>

            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-gray-400">
              <span>Fonte: {mockArticle.source}</span>
              <span className="hidden text-white/20 md:inline">•</span>
              <span>{formatPublishedAt(mockArticle.publishedAt)}</span>
            </div>

            <p className="mt-6 text-lg leading-8 text-gray-300">
              {mockArticle.summary}
            </p>
          </div>

          <div className="mt-10 space-y-7 pb-10 text-base leading-8 text-gray-200">
            {mockArticle.content.split("\n\n").map((paragraph, index) => (
              <p key={`${mockArticle.id}-${index}`}>{paragraph}</p>
            ))}
          </div>
        </article>
      </div>
    </main>
  );
}
