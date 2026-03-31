"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getDashboard, getSugestoes } from "@/services/api";
import { getUsuario } from "@/services/auth";
import CardSugestao from "@/components/CardSugestao";
import { formatarQuantidade } from "@/utils/formatarQuantidade";

type ProdutoResumo = {
  id: number;
  nome: string;
  codigo: string;
  categoria: string;
  unidade?: string;
  estoque_minimo: number;
  estoque_atual: number;
  consumo_diario: number;
  dias_restantes: number | null;
  critico: boolean;
  motivo: string;
};

type DashboardData = {
  total_produtos: number;
  total_itens_criticos: number;
  produtos_resumo: ProdutoResumo[];
};

type SugestaoIA = {
  produto_id: number;
  nome: string;
  codigo: string;
  unidade?: string;
  estoque_atual?: number;
  consumo_diario?: number;
  dias_restantes?: number | null;
  quantidade_sugerida: number | null;
  justificativa?: string;
  sugestao?: string;
  gerado_por_ia: boolean;
  erro?: boolean;
};

function formatConsumo(consumo: number) {
  return consumo === 0 ? "-" : consumo;
}

function formatDias(dias: number | null) {
  return dias === null ? "-" : dias;
}

export default function DashboardClient() {
  const router = useRouter();
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [sugestoes, setSugestoes] = useState<SugestaoIA[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadingIA, setLoadingIA] = useState(true);
  const [error, setError] = useState("");
  const [erroIA, setErroIA] = useState<string | null>(null);

  async function loadDashboard() {
    setIsLoading(true);
    setLoadingIA(true);
    setError("");
    setErroIA(null);

    const dashboardPromise = getDashboard();
    const sugestoesPromise = getSugestoes();

    try {
      const data = await dashboardPromise;
      setDashboard(data);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Erro ao carregar dashboard.");
      setDashboard(null);
    } finally {
      setIsLoading(false);
    }

    try {
      const [, sugestoesData] = await Promise.all([dashboardPromise.catch(() => null), sugestoesPromise]);
      setSugestoes(Array.isArray(sugestoesData) ? sugestoesData : []);
    } catch {
      setSugestoes([]);
      setErroIA("Sugestoes de IA temporariamente indisponiveis.");
    } finally {
      setLoadingIA(false);
    }
  }

  useEffect(() => {
    const usuario = getUsuario();

    if (usuario?.perfil === "tecnico") {
      router.replace("/produtos");
      return;
    }

    loadDashboard();
  }, [router]);

  const usuario = getUsuario();

  if (usuario?.perfil === "tecnico") {
    return null;
  }

  const produtos = dashboard?.produtos_resumo ?? [];
  const produtosCriticos = produtos.filter((produto) => produto.critico);
  const todasSugestoesComErro =
    sugestoes.length > 0 && sugestoes.every((sugestao) => sugestao.erro === true);
  const sugestoesOrdenadas = [...sugestoes].sort((a, b) => {
    if (a.gerado_por_ia !== b.gerado_por_ia) {
      return a.gerado_por_ia ? -1 : 1;
    }

    if (!a.gerado_por_ia && !b.gerado_por_ia) {
      return a.nome.localeCompare(b.nome);
    }

    return (b.quantidade_sugerida ?? 0) - (a.quantidade_sugerida ?? 0);
  });

  return (
    <section className="space-y-6">
      <header className="rounded-[32px] border border-[var(--border-strong)] bg-[var(--surface-panel)] p-6 md:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-[0.28em] text-[var(--text-muted)]">
              Dashboard
            </p>
            <h2 className="mt-3 text-3xl text-[var(--text-primary)] md:text-5xl">
              Painel principal de estoque
            </h2>
            <p className="mt-4 max-w-3xl text-sm leading-7 text-[var(--text-secondary)] md:text-base">
              Visao consolidada do estoque, com indicadores de criticidade, consumo e prioridade
              de reposicao.
            </p>
          </div>

          <button
            type="button"
            onClick={loadDashboard}
            className="rounded-full border border-[var(--border-strong)] px-5 py-3 text-sm font-semibold text-[var(--text-primary)]"
          >
            Atualizar
          </button>
        </div>
      </header>

      {error ? (
        <div className="rounded-2xl border border-[#d9654e] bg-[#ffe4dd] px-4 py-3 text-sm text-[#84210f]">
          {error}
        </div>
      ) : null}

      {isLoading ? (
        <p className="text-sm text-[var(--text-secondary)]">Carregando dashboard...</p>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            <article className="rounded-[28px] border border-[var(--border-strong)] bg-[var(--surface-panel)] p-6">
              <p className="text-sm uppercase tracking-[0.18em] text-[var(--text-muted)]">
                Total de produtos
              </p>
              <p className="mt-4 text-5xl text-[var(--text-primary)]">
                {dashboard?.total_produtos ?? 0}
              </p>
            </article>

            <article
              className={`rounded-[28px] border p-6 ${
                (dashboard?.total_itens_criticos ?? 0) > 0
                  ? "border-[#d78b77] bg-[#fff0ea]"
                  : "border-[var(--border-strong)] bg-[#f3efe8]"
              }`}
            >
              <p
                className={`text-sm uppercase tracking-[0.18em] ${
                  (dashboard?.total_itens_criticos ?? 0) > 0
                    ? "text-[#9a3c20]"
                    : "text-[var(--text-muted)]"
                }`}
              >
                Itens criticos
              </p>
              <p
                className={`mt-4 text-5xl ${
                  (dashboard?.total_itens_criticos ?? 0) > 0
                    ? "text-[#84210f]"
                    : "text-[var(--text-primary)]"
                }`}
              >
                {dashboard?.total_itens_criticos ?? 0}
              </p>
            </article>
          </div>

          <section
            className="rounded-[28px] p-6"
            style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)" }}
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-lg text-[var(--text-primary)]">✦</span>
                  <p className="text-sm uppercase tracking-[0.22em] text-[var(--text-muted)]">
                    Sugestoes de reposicao - IA
                  </p>
                  <span className="rounded-full bg-[#efe7ff] px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#5f3da6]">
                    GPT-4o-mini
                  </span>
                </div>
                <p className="mt-3 text-sm leading-7 text-[var(--text-secondary)]">
                  Gerado automaticamente com base no consumo dos ultimos 30 dias
                </p>
              </div>
            </div>

            {loadingIA ? (
              <div className="mt-6 space-y-3">
                <div className="h-2 overflow-hidden rounded-full bg-[#ece4d7]">
                  <div className="h-full w-1/3 animate-pulse rounded-full bg-[#b93c23]" />
                </div>
                <p className="text-sm text-[var(--text-secondary)]">
                  Consultando inteligencia artificial...
                </p>
              </div>
            ) : null}

            {!loadingIA && erroIA ? (
              <div className="mt-6 rounded-2xl border border-[#e3c56e] bg-[#fff7db] px-4 py-3 text-sm text-[#7f5a00]">
                Sugestoes de IA temporariamente indisponiveis.
              </div>
            ) : null}

            {!loadingIA && !erroIA && todasSugestoesComErro ? (
              <div className="mt-6 rounded-2xl border border-[#e3c56e] bg-[#fff7db] px-4 py-3 text-sm text-[#7f5a00]">
                ⚠ Servico de IA temporariamente indisponivel. Os dados de estoque continuam
                funcionando normalmente.
              </div>
            ) : null}

            {!loadingIA && !erroIA && sugestoesOrdenadas.length > 0 ? (
              <>
                <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {sugestoesOrdenadas.map((sugestao) => (
                    <CardSugestao key={sugestao.produto_id} sugestao={sugestao} />
                  ))}
                </div>

                <p className="mt-6 text-center text-xs leading-6 text-[var(--text-muted)]">
                  As sugestoes sao baseadas no consumo dos ultimos 30 dias e atualizadas a cada
                  30 minutos. Clique em Atualizar para forcar uma nova consulta.
                </p>
              </>
            ) : null}

            {!loadingIA && !erroIA && sugestoes.length === 0 ? (
              <p className="mt-6 text-sm text-[var(--text-secondary)]">
                Nenhuma sugestao disponivel. Registre movimentacoes para ativar a analise de IA.
              </p>
            ) : null}
          </section>

          <section className="rounded-[28px] border border-[var(--border-strong)] bg-[var(--surface-panel)] p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm uppercase tracking-[0.22em] text-[var(--text-muted)]">
                  Produtos
                </p>
                <h3 className="mt-2 text-2xl text-[var(--text-primary)]">Resumo completo</h3>
              </div>
              <span className="rounded-full bg-[var(--surface-elevated)] px-3 py-1 text-xs uppercase tracking-[0.16em] text-[var(--text-secondary)]">
                {produtos.length} itens
              </span>
            </div>

            <div className="mt-6 overflow-x-auto">
              <table className="min-w-full border-separate border-spacing-y-3">
                <thead>
                  <tr className="text-left text-xs uppercase tracking-[0.16em] text-[var(--text-muted)]">
                    <th className="px-4 py-2">Nome</th>
                    <th className="px-4 py-2">Codigo</th>
                    <th className="px-4 py-2">Categoria</th>
                    <th className="px-4 py-2">Estoque atual</th>
                    <th className="px-4 py-2">Consumo diario</th>
                    <th className="px-4 py-2">Dias restantes</th>
                    <th className="px-4 py-2">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {produtos.map((produto) => (
                    <tr
                      key={produto.id}
                      className={`${produto.critico ? "bg-[#fff1ed]" : "bg-[#fff8ef]"} text-sm text-[var(--text-primary)]`}
                    >
                      <td className="rounded-l-2xl px-4 py-4 font-semibold">{produto.nome}</td>
                      <td className="px-4 py-4 text-[var(--text-secondary)]">{produto.codigo}</td>
                      <td className="px-4 py-4 text-[var(--text-secondary)]">{produto.categoria}</td>
                      <td className="px-4 py-4 text-[var(--text-secondary)]">
                        {formatarQuantidade(produto.estoque_atual, produto.unidade)}
                      </td>
                      <td className="px-4 py-4 text-[var(--text-secondary)]">
                        {formatConsumo(produto.consumo_diario)}
                      </td>
                      <td className="px-4 py-4 text-[var(--text-secondary)]">
                        {formatDias(produto.dias_restantes)}
                      </td>
                      <td className="rounded-r-2xl px-4 py-4">
                        {produto.critico ? (
                          <div className="space-y-2">
                            <span className="inline-flex rounded-full bg-[#f6c7ab] px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#8a3411]">
                              Critico
                            </span>
                            <p className="text-xs font-semibold text-[#8a3411]">{produto.motivo}</p>
                          </div>
                        ) : (
                          <span className="inline-flex rounded-full bg-[#d7ead5] px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#27543a]">
                            OK
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {produtosCriticos.length > 0 ? (
            <section
              className="rounded-[28px] p-6"
              style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)" }}
            >
              <div>
                <p className="text-sm uppercase tracking-[0.22em]" style={{ color: "var(--text-secondary)" }}>
                  Alertas ativos
                </p>
                <h3 className="mt-2 text-2xl" style={{ color: "var(--text-primary)" }}>
                  Reposicao prioritaria
                </h3>
              </div>

              <div className="mt-6 grid gap-4 lg:grid-cols-2">
                {produtosCriticos.map((produto) => (
                  <article
                    key={produto.id}
                    className="rounded-[24px] px-5 py-5"
                    style={{ background: "var(--bg-primary)", border: "1px solid var(--danger)" }}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h4 className="text-xl" style={{ color: "var(--text-primary)" }}>{produto.nome}</h4>
                        <p className="mt-1 text-sm" style={{ color: "var(--text-secondary)" }}>{produto.codigo}</p>
                      </div>
                      <span className="rounded-full bg-[#ffe4dd] px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#84210f]">
                        Critico
                      </span>
                    </div>

                    <div className="mt-4 space-y-2 text-sm" style={{ color: "var(--text-secondary)" }}>
                      <p>
                        Estoque atual vs estoque minimo:{" "}
                        <strong>{formatarQuantidade(produto.estoque_atual, produto.unidade)}</strong> /{" "}
                        <strong>{formatarQuantidade(produto.estoque_minimo, produto.unidade)}</strong>
                      </p>
                      {produto.dias_restantes !== null ? (
                        <p>
                          Dias restantes: <strong>{produto.dias_restantes}</strong>
                        </p>
                      ) : null}
                    </div>

                    <div className="mt-4 rounded-2xl border border-[#d9654e] bg-[#ffe4dd] px-4 py-3 text-sm font-semibold text-[#84210f]">
                      {produto.motivo}
                    </div>

                    <Link
                      href={`/movimentacoes/nova?produto_id=${produto.id}`}
                      className="mt-4 inline-flex rounded-full bg-[#b93c23] px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90"
                    >
                      Repor estoque
                    </Link>
                  </article>
                ))}
              </div>
            </section>
          ) : null}
        </>
      )}
    </section>
  );
}
