"use client";

import { Fragment } from "react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { deletarProduto, getDashboard, registrarMovimentacao } from "@/services/api";
import { getUsuario } from "@/services/auth";
import StatusBadge from "@/components/products/StatusBadge";
import { formatarQuantidade } from "@/utils/formatarQuantidade";

type ProdutoResumo = {
  id: number;
  nome: string;
  codigo: string;
  categoria: string;
  unidade: string;
  estoque_minimo: number;
  estoque_atual: number;
  critico: boolean;
};

export default function ProductsPageClient() {
  const [produtos, setProdutos] = useState<ProdutoResumo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [openBaixaId, setOpenBaixaId] = useState<number | null>(null);
  const [baixaForm, setBaixaForm] = useState({
    quantidade: "1",
    motivo: "",
  });
  const [baixaError, setBaixaError] = useState("");
  const [isSubmittingBaixa, setIsSubmittingBaixa] = useState(false);
  const usuario = getUsuario();
  const isAdmin = usuario?.perfil === "admin";
  const isTecnico = usuario?.perfil === "tecnico";

  async function loadProdutos() {
    setIsLoading(true);
    setError("");

    try {
      const dashboard = await getDashboard();
      setProdutos(dashboard.produtos_resumo ?? []);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Erro ao carregar produtos.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadProdutos();
  }, []);

  useEffect(() => {
    if (!successMessage) {
      return undefined;
    }

    const timeoutId = window.setTimeout(() => {
      setSuccessMessage("");
    }, 3000);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [successMessage]);

  async function handleDelete(id: number) {
    const confirmed = window.confirm("Deseja realmente excluir este produto?");

    if (!confirmed) {
      return;
    }

    try {
      await deletarProduto(id);
      await loadProdutos();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Erro ao excluir produto.");
    }
  }

  function openBaixaForm(produto: ProdutoResumo) {
    setOpenBaixaId(produto.id);
    setBaixaForm({
      quantidade: produto.estoque_atual > 0 ? "1" : "0",
      motivo: "",
    });
    setBaixaError("");
    setSuccessMessage("");
  }

  function closeBaixaForm() {
    setOpenBaixaId(null);
    setBaixaForm({
      quantidade: "1",
      motivo: "",
    });
    setBaixaError("");
  }

  async function handleBaixaSubmit(produto: ProdutoResumo) {
    const quantidade = Number(baixaForm.quantidade);
    const motivo = baixaForm.motivo.trim();

    if (!Number.isInteger(quantidade) || quantidade <= 0) {
      setBaixaError("Informe uma quantidade inteira maior que zero.");
      return;
    }

    if (quantidade > produto.estoque_atual) {
      setBaixaError("Quantidade nao pode ser maior que o estoque atual.");
      return;
    }

    if (!motivo) {
      setBaixaError("Informe o motivo ou OS da baixa.");
      return;
    }

    setIsSubmittingBaixa(true);
    setBaixaError("");
    setSuccessMessage("");

    try {
      await registrarMovimentacao({
        produto_id: produto.id,
        tipo: "saida",
        quantidade,
        responsavel: motivo,
        usuario_id: usuario?.id,
      });

      setProdutos((current) =>
        current.map((item) =>
          item.id === produto.id
            ? {
                ...item,
                estoque_atual: item.estoque_atual - quantidade,
                critico: item.estoque_atual - quantidade <= item.estoque_minimo,
              }
            : item
        )
      );

      setSuccessMessage("Baixa registrada com sucesso.");
      closeBaixaForm();
    } catch (submitError) {
      if (submitError instanceof Error && submitError.status === 403) {
        setBaixaError("Produto nao liberado. Crie um pedido primeiro.");
        return;
      }

      setBaixaError(
        submitError instanceof Error ? submitError.message : "Nao foi possivel registrar a baixa."
      );
    } finally {
      setIsSubmittingBaixa(false);
    }
  }

  return (
    <section className="space-y-6">
      <header className="rounded-[28px] border border-[var(--border-strong)] bg-[var(--surface-panel)] p-6">
        <p className="text-sm uppercase tracking-[0.24em] text-[var(--text-muted)]">Produtos</p>
        <h2 className="mt-3 font-serif text-3xl text-[var(--text-primary)]">Listagem de produtos</h2>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--text-secondary)]">
          Tabela conectada ao dashboard consolidado, com estoque atual, status de alerta e acoes
          de manutencao do cadastro.
        </p>
      </header>

      <div className="rounded-[28px] border border-[var(--border-strong)] bg-[var(--surface-panel)] p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-serif text-2xl text-[var(--text-primary)]">Catalogo de produtos</h3>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              {isLoading ? "Carregando..." : `${produtos.length} produto(s) carregado(s)`}
            </p>
          </div>

          {isAdmin ? (
            <Link
              href="/produtos/novo"
              className="rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90"
            >
              Novo produto
            </Link>
          ) : null}
        </div>

        {error ? (
          <div className="mb-4 rounded-2xl border border-[var(--danger)] bg-[color:color-mix(in_srgb,var(--danger)_12%,transparent)] px-4 py-3 text-sm text-[var(--danger)]">
            {error}
          </div>
        ) : null}

        {successMessage ? (
          <div className="mb-4 rounded-2xl border border-[var(--success)] bg-[color:color-mix(in_srgb,var(--success)_12%,transparent)] px-4 py-3 text-sm text-[var(--success)]">
            {successMessage}
          </div>
        ) : null}

        {isLoading ? (
          <p className="text-sm text-[var(--text-secondary)]">Carregando...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full border-separate border-spacing-y-3">
              <thead>
                <tr className="text-left text-xs uppercase tracking-[0.16em] text-[var(--text-muted)]">
                  <th className="px-4 py-2">Nome</th>
                  <th className="px-4 py-2">Codigo (SKU)</th>
                  <th className="px-4 py-2">Categoria</th>
                  <th className="px-4 py-2">Estoque minimo</th>
                  <th className="px-4 py-2">Estoque atual</th>
                  <th className="px-4 py-2">Status</th>
                  <th className="px-4 py-2">Acoes</th>
                </tr>
              </thead>
              <tbody>
                {produtos.map((produto) => (
                  <Fragment key={produto.id}>
                    <tr key={produto.id} className="text-sm text-[var(--text-primary)]" style={{ background: "var(--bg-secondary)" }}>
                      <td className="rounded-l-2xl px-4 py-4 font-semibold">{produto.nome}</td>
                      <td className="px-4 py-4 text-[var(--text-secondary)]">{produto.codigo}</td>
                      <td className="px-4 py-4 text-[var(--text-secondary)]">{produto.categoria}</td>
                      <td className="px-4 py-4 text-[var(--text-secondary)]">
                        {formatarQuantidade(produto.estoque_minimo, produto.unidade)}
                      </td>
                      <td className="px-4 py-4 text-[var(--text-secondary)]">
                        {formatarQuantidade(produto.estoque_atual, produto.unidade)}
                      </td>
                      <td className="px-4 py-4">
                        <StatusBadge critico={produto.critico} />
                      </td>
                      <td className="rounded-r-2xl px-4 py-4">
                        <div className="flex flex-wrap gap-2">
                          <Link
                            href={`/pedidos/novo?produto_id=${produto.id}`}
                            className="inline-flex rounded-full border border-[var(--border)] px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-primary)]"
                          >
                            Solicitar item
                          </Link>
                          {isTecnico ? (
                            <button
                              type="button"
                              onClick={() => openBaixaForm(produto)}
                              disabled={produto.estoque_atual === 0}
                              title={produto.estoque_atual === 0 ? "Sem estoque disponivel" : "Dar baixa"}
                              className="inline-flex rounded-full border border-[var(--danger)] bg-[color:color-mix(in_srgb,var(--danger)_12%,transparent)] px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--danger)] disabled:cursor-not-allowed disabled:border-[var(--border)] disabled:bg-[var(--surface-elevated)] disabled:text-[var(--text-secondary)]"
                            >
                              Dar baixa
                            </button>
                          ) : null}
                          {isAdmin ? (
                            <>
                              <Link
                                href={`/produtos/${produto.id}`}
                                className="inline-flex rounded-full border border-[var(--border-strong)] px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-primary)]"
                              >
                                Editar
                              </Link>
                              <Link
                                href={`/movimentacoes/nova?produto_id=${produto.id}`}
                                className="inline-flex rounded-full border border-[var(--border)] px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-primary)]"
                              >
                                Registrar movimentacao
                              </Link>
                            </>
                          ) : null}
                          {isAdmin ? (
                            <button
                              type="button"
                              onClick={() => handleDelete(produto.id)}
                              className="inline-flex rounded-full border border-[var(--danger)] px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--danger)]"
                            >
                              Excluir
                            </button>
                          ) : null}
                        </div>
                      </td>
                    </tr>

                    {isTecnico && openBaixaId === produto.id ? (
                      <tr key={`${produto.id}-baixa`}>
                        <td colSpan={7} className="px-2 pt-0">
                          <div className="rounded-[24px] p-5" style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)" }}>
                            <div className="grid gap-4 md:grid-cols-[180px_minmax(0,1fr)_auto]">
                              <label className="space-y-2 text-sm text-[var(--text-secondary)]">
                                <span>Quantidade ({produto.unidade})</span>
                                <input
                                  type="number"
                                  min="1"
                                  max={produto.estoque_atual}
                                  step="1"
                                  value={baixaForm.quantidade}
                                  onChange={(event) =>
                                    setBaixaForm((current) => ({
                                      ...current,
                                      quantidade: event.target.value,
                                    }))
                                  }
                                  disabled={isSubmittingBaixa}
                                  className="w-full rounded-2xl border border-[var(--border-strong)] px-4 py-3 text-[var(--text-primary)]"
                                  style={{ background: "var(--bg-secondary)", color: "var(--text-primary)" }}
                                />
                              </label>

                              <label className="space-y-2 text-sm text-[var(--text-secondary)]">
                                <span>Motivo/OS</span>
                                <input
                                  value={baixaForm.motivo}
                                  onChange={(event) =>
                                    setBaixaForm((current) => ({
                                      ...current,
                                      motivo: event.target.value,
                                    }))
                                  }
                                  disabled={isSubmittingBaixa}
                                  placeholder="OS 1234 - Cliente Joao"
                                  className="w-full rounded-2xl border border-[var(--border-strong)] px-4 py-3 text-[var(--text-primary)]"
                                  style={{ background: "var(--bg-secondary)", color: "var(--text-primary)" }}
                                />
                              </label>

                              <div className="flex flex-wrap items-end gap-3">
                                <button
                                  type="button"
                                  onClick={() => handleBaixaSubmit(produto)}
                                  disabled={isSubmittingBaixa}
                                  className="rounded-full bg-[var(--danger)] px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
                                >
                                  {isSubmittingBaixa ? "Confirmando..." : "Confirmar baixa"}
                                </button>
                                <button
                                  type="button"
                                  onClick={closeBaixaForm}
                                  disabled={isSubmittingBaixa}
                                  className="rounded-full border border-[var(--border-strong)] px-5 py-3 text-sm font-semibold text-[var(--text-primary)]"
                                >
                                  Cancelar
                                </button>
                              </div>
                            </div>

                            {baixaError ? (
                              <div className="mt-4 rounded-2xl border border-[var(--danger)] bg-[color:color-mix(in_srgb,var(--danger)_12%,transparent)] px-4 py-3 text-sm text-[var(--danger)]">
                                <span>{baixaError}</span>
                                {baixaError === "Produto nao liberado. Crie um pedido primeiro." ? (
                                  <Link
                                    href={`/pedidos/novo?produto_id=${produto.id}`}
                                    className="ml-2 font-semibold underline underline-offset-4"
                                  >
                                    Criar pedido
                                  </Link>
                                ) : null}
                              </div>
                            ) : null}
                          </div>
                        </td>
                      </tr>
                    ) : null}
                  </Fragment>
                ))}
              </tbody>
            </table>

            {produtos.length === 0 ? (
              <p className="px-4 py-6 text-sm text-[var(--text-secondary)]">Nenhum produto encontrado.</p>
            ) : null}
          </div>
        )}
      </div>
    </section>
  );
}
