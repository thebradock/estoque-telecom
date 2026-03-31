"use client";

import { Fragment } from "react";
import { useEffect, useState } from "react";
import { aprovarPedido, getPedidos, getUsuarios, recusarPedido } from "@/services/api";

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
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(dateValue));
}

function normalizeStatusLabel(status: string) {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

export default function PedidosAdminPageClient() {
  const [pedidos, setPedidos] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [tecnicoFilter, setTecnicoFilter] = useState("");
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [recusaId, setRecusaId] = useState<number | null>(null);
  const [recusaMotivo, setRecusaMotivo] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdatingId, setIsUpdatingId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [statusMessage, setStatusMessage] = useState("");

  async function loadData(nextStatus = statusFilter) {
    setIsLoading(true);
    setError("");

    try {
      const [pedidosData, usuariosData] = await Promise.all([
        getPedidos(nextStatus || undefined),
        getUsuarios(),
      ]);

      setPedidos(Array.isArray(pedidosData) ? pedidosData : []);
      setUsuarios(Array.isArray(usuariosData) ? usuariosData.filter((usuario) => usuario.perfil === "tecnico") : []);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Erro ao carregar pedidos.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadData(statusFilter);
  }, [statusFilter]);

  const pedidosFiltrados = tecnicoFilter
    ? pedidos.filter((pedido) => String(pedido.usuario?.id) === tecnicoFilter)
    : pedidos;

  async function handleAprovar(pedidoId: number) {
    setError("");
    setStatusMessage("");
    setIsUpdatingId(pedidoId);

    try {
      const atualizado = await aprovarPedido(pedidoId);
      setPedidos((current) =>
        current.map((pedido) => (pedido.id === pedidoId ? atualizado : pedido))
      );
      setStatusMessage("Pedido aprovado com sucesso.");
      window.dispatchEvent(new Event("pedidos-updated"));
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Erro ao aprovar pedido.");
    } finally {
      setIsUpdatingId(null);
    }
  }

  async function handleRecusar(pedidoId: number) {
    setError("");
    setStatusMessage("");
    setIsUpdatingId(pedidoId);

    try {
      const atualizado = await recusarPedido(pedidoId, recusaMotivo);
      setPedidos((current) =>
        current.map((pedido) => (pedido.id === pedidoId ? atualizado : pedido))
      );
      setRecusaId(null);
      setRecusaMotivo("");
      setStatusMessage("Pedido recusado com sucesso.");
      window.dispatchEvent(new Event("pedidos-updated"));
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Erro ao recusar pedido.");
    } finally {
      setIsUpdatingId(null);
    }
  }

  return (
    <section className="space-y-6">
      <header className="rounded-[28px] border border-[var(--border-strong)] bg-[var(--surface-panel)] p-6">
        <p className="text-sm uppercase tracking-[0.24em] text-[var(--text-muted)]">Administracao</p>
        <h2 className="mt-3 font-serif text-3xl text-[var(--text-primary)]">Gestao de pedidos</h2>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--text-secondary)]">
          Acompanhe o funil completo de solicitacoes dos tecnicos, aprove retiradas e registre recusas com contexto.
        </p>
      </header>

      <div className="rounded-[28px] border border-[var(--border-strong)] bg-[var(--surface-panel)] p-6">
        <div className="flex flex-wrap gap-4">
          <label className="space-y-2 text-sm text-[var(--text-secondary)]">
            <span>Filtrar por status</span>
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="min-w-[220px] rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-secondary)] px-4 py-3 text-[var(--text-primary)] outline-none transition focus:border-[var(--accent)]"
            >
              {statusOptions.map((option) => (
                <option key={option.value || "todos"} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-2 text-sm text-[var(--text-secondary)]">
            <span>Filtrar por tecnico</span>
            <select
              value={tecnicoFilter}
              onChange={(event) => setTecnicoFilter(event.target.value)}
              className="min-w-[260px] rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-secondary)] px-4 py-3 text-[var(--text-primary)] outline-none transition focus:border-[var(--accent)]"
            >
              <option value="">Todos</option>
              {usuarios.map((usuario) => (
                <option key={usuario.id} value={usuario.id}>
                  {usuario.nome}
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

        <div className="mt-6 overflow-x-auto">
          {isLoading ? (
            <p className="text-sm text-[var(--text-secondary)]">Carregando pedidos...</p>
          ) : pedidosFiltrados.length === 0 ? (
            <p className="text-sm text-[var(--text-secondary)]">Nenhum pedido encontrado para os filtros selecionados.</p>
          ) : (
            <table className="min-w-full border-separate border-spacing-y-3">
              <thead>
                <tr className="text-left text-xs uppercase tracking-[0.16em] text-[var(--text-muted)]">
                  <th className="px-4 py-2">Data</th>
                  <th className="px-4 py-2">Tecnico</th>
                  <th className="px-4 py-2">Itens</th>
                  <th className="px-4 py-2">Status</th>
                  <th className="px-4 py-2">Acoes</th>
                </tr>
              </thead>
              <tbody>
                {pedidosFiltrados.map((pedido) => {
                  const isExpanded = expandedId === pedido.id;
                  const isRecusando = recusaId === pedido.id;

                  return (
                    <Fragment key={pedido.id}>
                      <tr className="bg-[var(--bg-secondary)] text-sm text-[var(--text-primary)]">
                        <td className="rounded-l-2xl px-4 py-4 text-[var(--text-secondary)]">
                          {formatDate(pedido.criado_em)}
                        </td>
                        <td className="px-4 py-4">
                          <p className="font-semibold">{pedido.usuario?.nome || "-"}</p>
                          <p className="mt-1 text-xs text-[var(--text-muted)]">{pedido.usuario?.email || ""}</p>
                        </td>
                        <td className="px-4 py-4">
                          <button
                            type="button"
                            onClick={() => setExpandedId(isExpanded ? null : pedido.id)}
                            className="rounded-full border border-[var(--border-strong)] px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-primary)]"
                            title={pedido.itens.map((item) => `${item.produto?.nome || "Produto"} x ${item.quantidade}`).join(", ")}
                          >
                            {pedido.itens.length} itens
                          </button>
                        </td>
                        <td className="px-4 py-4">
                          <span
                            className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] ${
                              statusStyles[pedido.status] || "bg-[var(--surface-elevated)] text-[var(--text-secondary)]"
                            }`}
                          >
                            {normalizeStatusLabel(pedido.status)}
                          </span>
                        </td>
                        <td className="rounded-r-2xl px-4 py-4">
                          {pedido.status === "pendente" ? (
                            <div className="flex flex-wrap gap-2">
                              <button
                                type="button"
                                onClick={() => handleAprovar(pedido.id)}
                                disabled={isUpdatingId === pedido.id}
                                className="rounded-full bg-[var(--success)] px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-white transition hover:opacity-90 disabled:opacity-60"
                              >
                                Aprovar
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setRecusaId(isRecusando ? null : pedido.id);
                                  setRecusaMotivo(pedido.status === "recusado" ? pedido.observacao || "" : "");
                                }}
                                disabled={isUpdatingId === pedido.id}
                                className="rounded-full border border-[var(--danger)] px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--danger)] transition hover:bg-[color:color-mix(in_srgb,var(--danger)_10%,transparent)] disabled:opacity-60"
                              >
                                Recusar
                              </button>
                            </div>
                          ) : pedido.status === "aprovado" ? (
                            <span className="text-sm text-[var(--text-secondary)]">Aguardando retirada</span>
                          ) : pedido.status === "retirado" ? (
                            <span className="text-sm text-[var(--text-secondary)]">Concluido</span>
                          ) : (
                            <span className="text-sm text-[var(--text-secondary)]">Recusado</span>
                          )}
                        </td>
                      </tr>

                      {isRecusando ? (
                        <tr key={`${pedido.id}-recusa`}>
                          <td colSpan={5} className="px-2 pt-0">
                            <div className="rounded-[22px] border border-[var(--border)] bg-[var(--surface-elevated)] p-4">
                              <label className="block space-y-2 text-sm text-[var(--text-secondary)]">
                                <span>Motivo da recusa</span>
                                <input
                                  value={recusaMotivo}
                                  onChange={(event) => setRecusaMotivo(event.target.value)}
                                  disabled={isUpdatingId === pedido.id}
                                  className="w-full rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-secondary)] px-4 py-3 text-[var(--text-primary)]"
                                  placeholder="Opcional"
                                />
                              </label>
                              <div className="mt-4 flex flex-wrap gap-3">
                                <button
                                  type="button"
                                  onClick={() => handleRecusar(pedido.id)}
                                  disabled={isUpdatingId === pedido.id}
                                  className="rounded-full bg-[var(--danger)] px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
                                >
                                  {isUpdatingId === pedido.id ? "Recusando..." : "Confirmar recusa"}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setRecusaId(null);
                                    setRecusaMotivo("");
                                  }}
                                  className="rounded-full border border-[var(--border-strong)] px-5 py-3 text-sm font-semibold text-[var(--text-primary)]"
                                >
                                  Cancelar
                                </button>
                              </div>
                            </div>
                          </td>
                        </tr>
                      ) : null}

                      {isExpanded ? (
                        <tr key={`${pedido.id}-itens`}>
                          <td colSpan={5} className="px-2 pt-0">
                            <div className="rounded-[22px] border border-[var(--border-strong)] bg-[var(--bg-secondary)] p-4">
                              <table className="min-w-full">
                                <thead>
                                  <tr className="text-left text-xs uppercase tracking-[0.14em] text-[var(--text-muted)]">
                                    <th className="pb-3 pr-4">Produto</th>
                                    <th className="pb-3 pr-4">Codigo</th>
                                    <th className="pb-3">Quantidade</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {pedido.itens.map((item) => (
                                    <tr key={item.id} className="text-sm text-[var(--text-primary)]">
                                      <td className="border-t border-[var(--border-strong)] py-3 pr-4">
                                        {item.produto?.nome || "-"}
                                      </td>
                                      <td className="border-t border-[var(--border-strong)] py-3 pr-4 text-[var(--text-secondary)]">
                                        {item.produto?.codigo || "-"}
                                      </td>
                                      <td className="border-t border-[var(--border-strong)] py-3 text-[var(--text-secondary)]">
                                        {item.quantidade}
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </td>
                        </tr>
                      ) : null}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </section>
  );
}
