"use client";

import Link from "next/link";
import { useTheme } from "@/contexts/ThemeContext";
import { formatarQuantidade } from "@/utils/formatarQuantidade";

function formatNumber(value) {
  if (value === null || value === undefined) {
    return "-";
  }

  return Number(value);
}

export default function CardSugestao({ sugestao }) {
  const { tema } = useTheme();
  const isErrorCard = sugestao.erro === true;
  const warningBackground = tema === "escuro" ? "rgba(217, 119, 6, 0.15)" : "#fefce8";

  return (
    <article
      className={`rounded-[24px] p-5 shadow-sm ${
        isErrorCard
          ? "border-l-4 border-l-[#d4a017]"
          : sugestao.gerado_por_ia
            ? "border-l-4 border-l-[#7c3aed]"
            : "border-l-4 border-l-[#b9b3a5]"
      }`}
      style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)" }}
    >
      <header className="flex items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-lg font-semibold" style={{ color: "var(--text-primary)" }}>
              {sugestao.nome}
            </h3>
            <span className="text-sm" style={{ color: "var(--text-secondary)" }}>
              {sugestao.codigo}
            </span>
          </div>
        </div>

        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] ${
            isErrorCard
              ? "bg-[#fff4cc] text-[#8a6a00]"
              : sugestao.gerado_por_ia
                ? "bg-[#efe7ff] text-[#5f3da6]"
                : "bg-[#ebe7e0] text-[#70685a]"
          }`}
        >
          {isErrorCard ? "Indisponivel" : sugestao.gerado_por_ia ? "IA" : "Sem dados"}
        </span>
      </header>

      {sugestao.gerado_por_ia ? (
        <div className="mt-5 space-y-4">
          <div>
            <p className="text-3xl font-semibold" style={{ color: "var(--text-primary)" }}>
              Comprar {formatNumber(sugestao.quantidade_sugerida)} unidades
            </p>
            <p className="mt-1 text-sm" style={{ color: "var(--text-secondary)" }}>
              para cobrir 30 dias com margem de seguranca
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 text-sm" style={{ color: "var(--text-secondary)" }}>
            <div
              className="rounded-2xl px-3 py-3"
              style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)" }}
            >
              <p className="text-xs uppercase tracking-[0.16em] text-[var(--text-muted)]">
                Estoque atual
              </p>
              <p className="mt-2 font-semibold" style={{ color: "var(--text-primary)" }}>
                {formatarQuantidade(formatNumber(sugestao.estoque_atual), sugestao.unidade)}
              </p>
            </div>
            <div
              className="rounded-2xl px-3 py-3"
              style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)" }}
            >
              <p className="text-xs uppercase tracking-[0.16em] text-[var(--text-muted)]">
                Consumo diario
              </p>
              <p className="mt-2 font-semibold" style={{ color: "var(--text-primary)" }}>
                {formatNumber(sugestao.consumo_diario)} un./dia
              </p>
            </div>
            <div
              className="rounded-2xl px-3 py-3"
              style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)" }}
            >
              <p className="text-xs uppercase tracking-[0.16em] text-[var(--text-muted)]">
                Dias restantes
              </p>
              <p className="mt-2 font-semibold" style={{ color: "var(--text-primary)" }}>
                {sugestao.dias_restantes === null || sugestao.dias_restantes === undefined
                  ? "-"
                  : `${sugestao.dias_restantes} dias`}
              </p>
            </div>
          </div>

          <blockquote
            className="rounded-2xl px-4 py-3 text-sm italic"
            style={{
              background: "var(--bg-primary)",
              border: "1px solid var(--border)",
              color: "var(--text-secondary)",
            }}
          >
            "{sugestao.justificativa}"
          </blockquote>
        </div>
      ) : (
        <div
          className="mt-5 rounded-2xl px-4 py-4 text-sm italic"
          style={
            isErrorCard
              ? {
                  background: warningBackground,
                  border: "1px solid var(--border)",
                  color: "var(--text-primary)",
                }
              : {
                  background: "var(--bg-primary)",
                  border: "1px solid var(--border)",
                  color: "var(--text-secondary)",
                }
          }
        >
          {sugestao.erro ? "⚠ " : ""}
          {sugestao.sugestao}
        </div>
      )}

      <footer className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-strong)] pt-4">
        <Link
          href={`/movimentacoes/nova?produto_id=${sugestao.produto_id}&tipo=entrada`}
          className="inline-flex rounded-full bg-[#7c3aed] px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90"
        >
          Registrar entrada
        </Link>
        <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
          Sugestao gerada por IA - revise antes de comprar
        </p>
      </footer>
    </article>
  );
}
