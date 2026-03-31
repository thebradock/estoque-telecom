"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getPedidos, retirarPedido } from "@/services/api";
import { getUsuario } from "@/services/auth";
import { formatarQuantidade } from "@/utils/formatarQuantidade";

const statusOptions = [
  { value: "", label: "Todos" },
  { value: "pendente", label: "Pendente" },
  { value: "aprovado", label: "Aprovado" },
  { value: "retirado", label: "Retirado" },
  { value: "recusado", label: "Recusado" },
];

const statusStyles = {
  pendente: "bg-[color:color-mix(in_srgb,var(--warning)_18%,transparent)] text-[var(--warning)]",
  aprovado: "bg-[color:color-mix(in_srgb,var(--accent)_16%,transparent)] text-[var(--accent)]",
  retirado: "bg-[var(--badge-ok-bg)] text-[var(--badge-ok-text)]",
  recusado: "bg-[var(--badge-critico-bg)] text-[var(--badge-critico-text)]",
};

function formatDate(dateValue: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(dateValue));
}

function normalizeStatusLabel(status: string) {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

export default function PedidosPageClient() {
  const usuario = getUsuario();
  const [pedidos, setPedidos] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdatingId, setIsUpdatingId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [statusMessage, setStatusMessage] = useState("");

  async function loadPedidos(nextStatus = statusFilter) {
    setIsLoading(true);
    setError("");

    try {
      const data = await getPedidos(nextStatus || undefined);
      setPedidos(Array.isArray(data) ? data : []);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Erro ao carregar pedidos.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadPedidos(statusFilter);
  }, [statusFilter]);

  async function handleRetirar(pedidoId: number) {
    setError("");
    setStatusMessage("");
    setIsUpdatingId(pedidoId);

    try {
      await retirarPedido(pedidoId);
      setStatusMessage("Retirada confirmada com sucesso.");
      window.dispatchEvent(new Event("pedidos-updated"));
      await loadPedidos(statusFilter);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Erro ao retirar pedido.");
    } finally {
      setIsUpdatingId(null);
    }
  }

  return (
    <section className="space-y-6">
      <header className="rounded-[28px] border border-[var(--border-strong)] bg-[var(--surface-panel)] p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-[var(--text-muted)]">Pedidos</p>
            <h2 className="mt-3 font-serif text-3xl text-[var(--text-primary)]">Meus pedidos</h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--text-secondary)]">
              Acompanhe solicitacoes de materiais, aprovacoes e retiradas em um unico fluxo.
            </p>
          </div>

          <Link
            href="/pedidos/novo"
            className="rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90"
          >
            Novo pedido
          </Link>
        </div>
      </header>

      <div className="rounded-[28px] border border-[var(--border-strong)] bg-[var(--surface-panel)] p-6">
        <div className="flex flex-wrap items-end gap-3">
          <label className="space-y-2 text-sm text-[var(--text-secondary)]">
            <span>Filtrar por status</span>
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="min-w-[220px] rounded-2xl border border-[var(--border-strong)] px-4 py-3 text-[var(--text-primary)] outline-none transition focus:border-[var(--accent)]"
              style={{ background: "var(--bg-secondary)", color: "var(--text-primary)" }}
            >
              {statusOptions.map((option) => (
                <option key={option.value || "todos"} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {error ? (
          <div className="mt-5 rounded-2xl border border-[var(--danger)] bg-[color:color-mix(in_srgb,var(--danger)_12%,transparent)] px-4 py-3 text-sm text-[var(--danger)]">
            {error}
          </div>
        ) : null}

        {statusMessage ? (
          <div className="mt-5 rounded-2xl border border-[var(--success)] bg-[color:color-mix(in_srgb,var(--success)_12%,transparent)] px-4 py-3 text-sm text-[var(--success)]">
            {statusMessage}
          </div>
        ) : null}

        <div className="mt-6 space-y-4">
          {isLoading ? (
            <p className="text-sm text-[var(--text-secondary)]">Carregando pedidos...</p>
          ) : pedidos.length === 0 ? (
            <div className="rounded-2xl px-5 py-6 text-sm text-[var(--text-secondary)]" style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)" }}>
              Nenhum pedido encontrado para o filtro selecionado.
            </div>
          ) : (
            pedidos.map((pedido) => (
              <article
                key={pedido.id}
                className="rounded-[26px] p-5 shadow-[0_18px_40px_rgba(15,23,42,0.08)]"
                style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)" }}
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-[0.18em] text-[var(--text-muted)]">
                      Pedido de {formatDate(pedido.criado_em)}
                    </p>
                    <h3 className="mt-2 text-xl font-semibold text-[var(--text-primary)]">
                      {pedido.itens.length} item(ns) solicitados
                    </h3>
                    {usuario?.perfil === "admin" && pedido.usuario?.nome ? (
                      <p className="mt-2 text-sm text-[var(--text-secondary)]">
                        Solicitante: <strong className="text-[var(--text-primary)]">{pedido.usuario.nome}</strong>
                      </p>
                    ) : null}
                  </div>

                  <span
                    className={`inline-flex rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] ${
                      statusStyles[pedido.status] || "bg-[var(--surface-elevated)] text-[var(--text-secondary)]"
                    }`}
                  >
                    {normalizeStatusLabel(pedido.status)}
                  </span>
                </div>

                <ul className="mt-5 space-y-2 text-sm text-[var(--text-primary)]">
                  {pedido.itens.map((item) => (
                    <li key={item.id} className="rounded-2xl px-4 py-3" style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)" }}>
                      {item.produto?.nome || "Produto"} x {formatarQuantidade(item.quantidade, item.produto?.unidade)}
                    </li>
                  ))}
                </ul>

                {pedido.observacao ? (
                  <p
                    className={`mt-4 rounded-2xl px-4 py-3 text-sm italic ${
                      pedido.status === "recusado"
                        ? "border border-[var(--danger)] bg-[color:color-mix(in_srgb,var(--danger)_12%,transparent)] text-[var(--danger)]"
                        : "border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-[var(--text-secondary)]"
                    }`}
                  >
                    {pedido.status === "recusado" ? `Motivo da recusa: ${pedido.observacao}` : pedido.observacao}
                  </p>
                ) : null}

                {pedido.status === "aprovado" && usuario?.perfil === "tecnico" ? (
                  <div className="mt-5">
                    <button
                      type="button"
                      onClick={() => handleRetirar(pedido.id)}
                      disabled={isUpdatingId === pedido.id}
                      className="rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isUpdatingId === pedido.id ? "Confirmando..." : "Confirmar retirada"}
                    </button>
                  </div>
                ) : null}
              </article>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
