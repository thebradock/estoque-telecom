"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getDashboard, getMovimentacoes, getMovimentacoesMinhas, getProdutos } from "@/services/api";
import { getUsuario } from "@/services/auth";
import { formatarQuantidade } from "@/utils/formatarQuantidade";

function formatDate(dateValue: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(dateValue));
}

function TypeBadge({ tipo }: { tipo: string }) {
  const isEntrada = tipo === "entrada";

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] ${
        isEntrada
          ? "bg-[var(--badge-ok-bg)] text-[var(--badge-ok-text)]"
          : "bg-[var(--badge-critico-bg)] text-[var(--badge-critico-text)]"
      }`}
    >
      {isEntrada ? "Entrada" : "Saida"}
    </span>
  );
}

type Produto = {
  id: number;
  nome: string;
  codigo: string;
  unidade?: string;
};

type Movimentacao = {
  id: number;
  produto_id: number;
  data: string;
  tipo: string;
  quantidade: number;
  responsavel: string;
  produto?: {
    nome?: string;
    codigo?: string;
    unidade?: string;
  };
  usuario?: {
    nome?: string;
  };
};

type DashboardData = {
  produtos_resumo?: Array<{
    id: number;
    estoque_atual: number;
    unidade?: string;
  }>;
};

export default function MovimentacoesPage() {
  const usuario = getUsuario();
  const isAdmin = usuario?.perfil === "admin";
  const [produtoId, setProdutoId] = useState("");
  const [apenasMinhas, setApenasMinhas] = useState(!isAdmin);
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [movimentacoes, setMovimentacoes] = useState<Movimentacao[]>([]);
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadData(currentProdutoId = produtoId, currentApenasMinhas = apenasMinhas) {
    setIsLoading(true);
    setError("");

    try {
      const [produtosData, movimentacoesData, dashboardData] = await Promise.all([
        getProdutos().catch(() => []),
        (currentApenasMinhas ? getMovimentacoesMinhas() : getMovimentacoes(currentProdutoId || undefined)).catch(() => []),
        getDashboard().catch(() => null),
      ]);

      setProdutos(Array.isArray(produtosData) ? produtosData : []);
      const baseMovimentacoes = Array.isArray(movimentacoesData) ? movimentacoesData : [];
      setMovimentacoes(
        currentProdutoId
          ? baseMovimentacoes.filter(
              (movimentacao) => String(movimentacao.produto_id) === String(currentProdutoId)
            )
          : baseMovimentacoes
      );
      setDashboard(dashboardData);
    } catch (loadError) {
      setError(
        loadError instanceof Error ? loadError.message : "Erro ao carregar historico de movimentacoes."
      );
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadData("", !isAdmin);
  }, [isAdmin]);

  const produtoSelecionado = produtoId
    ? produtos.find((produto) => String(produto.id) === String(produtoId))
    : null;

  const saldoAtual = produtoSelecionado
    ? dashboard?.produtos_resumo?.find((produto) => produto.id === produtoSelecionado.id)?.estoque_atual
    : null;

  return (
    <section className="space-y-6">
      <header className="rounded-[28px] border border-[var(--border-strong)] bg-[var(--surface-panel)] p-6">
        <p className="text-sm uppercase tracking-[0.24em] text-[var(--text-muted)]">
          {isAdmin ? "Movimentacoes" : "Meu historico"}
        </p>
        <h2 className="mt-3 font-serif text-3xl text-[var(--text-primary)]">
          {isAdmin ? "Historico de movimentacoes" : "Meu historico"}
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--text-secondary)]">
          {isAdmin
            ? "Consulte entradas e saidas por data, filtre por produto e acompanhe o saldo atual do item selecionado."
            : "Consulte apenas as movimentacoes registradas em seu nome e acompanhe o saldo atual do produto selecionado."}
        </p>
      </header>

      <div className="rounded-[28px] border border-[var(--border-strong)] bg-[var(--surface-panel)] p-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-wrap items-end gap-3">
            <label className="space-y-2 text-sm text-[var(--text-secondary)]">
              <span>Filtrar por produto</span>
              <select
                value={produtoId}
                onChange={(event) => setProdutoId(event.target.value)}
                className="min-w-[260px] rounded-2xl border border-[var(--border-strong)] px-4 py-3 text-[var(--text-primary)] outline-none transition focus:border-[var(--accent)]"
                style={{ background: "var(--bg-secondary)", color: "var(--text-primary)" }}
              >
                <option value="">Todos os produtos</option>
                {produtos.map((produto) => (
                  <option key={produto.id} value={produto.id}>
                    {produto.nome} ({produto.codigo})
                  </option>
                ))}
              </select>
            </label>

            {isAdmin ? (
              <label className="flex items-center gap-2 rounded-2xl border border-[var(--border-strong)] px-4 py-3 text-sm text-[var(--text-secondary)]">
                <input
                  type="checkbox"
                  checked={apenasMinhas}
                  onChange={(event) => setApenasMinhas(event.target.checked)}
                />
                Apenas minhas movimentacoes
              </label>
            ) : null}

            <button
              type="button"
              onClick={() => loadData(produtoId, isAdmin ? apenasMinhas : true)}
              className="rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90"
            >
              Aplicar filtro
            </button>

            {produtoId || (isAdmin && apenasMinhas) ? (
              <button
                type="button"
                onClick={() => {
                  const nextApenasMinhas = !isAdmin;
                  setProdutoId("");
                  setApenasMinhas(nextApenasMinhas);
                  loadData("", nextApenasMinhas);
                }}
                className="rounded-full border border-[var(--border-strong)] px-5 py-3 text-sm font-semibold text-[var(--text-primary)]"
              >
                Limpar
              </button>
            ) : null}
          </div>

          {isAdmin ? (
            <Link
              href="/movimentacoes/nova"
              className="rounded-full border border-[var(--border-strong)] px-5 py-3 text-sm font-semibold text-[var(--text-primary)]"
            >
              Nova movimentacao
            </Link>
          ) : null}
        </div>

        {produtoSelecionado ? (
          <div className="mt-5 rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)] px-4 py-4">
            <p className="text-xs uppercase tracking-[0.16em] text-[var(--text-muted)]">
              Saldo atual do produto selecionado
            </p>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
              <p className="text-lg font-semibold text-[var(--text-primary)]">{produtoSelecionado.nome}</p>
              <span className="rounded-full bg-[var(--surface-elevated)] px-4 py-2 text-sm font-semibold text-[var(--text-primary)]">
                {formatarQuantidade(saldoAtual ?? 0, produtoSelecionado?.unidade)}
              </span>
            </div>
          </div>
        ) : null}
      </div>

      {error ? (
        <div className="rounded-2xl border border-[var(--danger)] bg-[color:color-mix(in_srgb,var(--danger)_12%,transparent)] px-4 py-3 text-sm text-[var(--danger)]">
          {error}
        </div>
      ) : null}

      <div className="rounded-[28px] border border-[var(--border-strong)] bg-[var(--surface-panel)] p-6">
        {isLoading ? (
          <p className="text-sm text-[var(--text-secondary)]">Carregando...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full border-separate border-spacing-y-3">
              <thead>
                <tr className="text-left text-xs uppercase tracking-[0.16em] text-[var(--text-muted)]">
                  <th className="px-4 py-2">Data</th>
                  <th className="px-4 py-2">Produto</th>
                  <th className="px-4 py-2">Tipo</th>
                  <th className="px-4 py-2">Quantidade</th>
                  <th className="px-4 py-2">Responsavel</th>
                  <th className="px-4 py-2">Tecnico</th>
                </tr>
              </thead>
              <tbody>
                {movimentacoes.map((movimentacao) => (
                  <tr key={movimentacao.id} className="text-sm text-[var(--text-primary)]" style={{ background: "var(--bg-secondary)" }}>
                    <td className="rounded-l-2xl px-4 py-4 text-[var(--text-secondary)]">
                      {formatDate(movimentacao.data)}
                    </td>
                    <td className="px-4 py-4 font-semibold">
                      {movimentacao.produto?.nome ?? "-"}
                      {movimentacao.produto?.codigo ? (
                        <span className="ml-2 text-xs text-[var(--text-muted)]">
                          {movimentacao.produto.codigo}
                        </span>
                      ) : null}
                    </td>
                    <td className="px-4 py-4">
                      <TypeBadge tipo={movimentacao.tipo} />
                    </td>
                    <td className="px-4 py-4 text-[var(--text-secondary)]">
                      {formatarQuantidade(movimentacao.quantidade, movimentacao.produto?.unidade)}
                    </td>
                    <td className="px-4 py-4 text-[var(--text-secondary)]">{movimentacao.responsavel || "-"}</td>
                    <td className="rounded-r-2xl px-4 py-4 text-[var(--text-secondary)]">
                      {movimentacao.usuario?.nome || "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {movimentacoes.length === 0 ? (
              <p className="px-4 py-6 text-sm text-[var(--text-secondary)]">
                Nenhuma movimentacao encontrada para o filtro selecionado.
              </p>
            ) : null}
          </div>
        )}
      </div>
    </section>
  );
}
