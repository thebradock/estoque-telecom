"use client";

import { useEffect, useState } from "react";
import { getRelatorioTecnicos, getUsuarios } from "@/services/api";

function getDefaultStartDate() {
  const date = new Date();
  date.setDate(date.getDate() - 30);
  return date.toISOString().split("T")[0];
}

function getDefaultEndDate() {
  return new Date().toISOString().split("T")[0];
}

function formatDate(dateValue) {
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(dateValue));
}

export default function RelatoriosAdminPageClient() {
  const [usuarios, setUsuarios] = useState([]);
  const [relatorio, setRelatorio] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [filtros, setFiltros] = useState({
    usuario_id: "",
    data_inicio: getDefaultStartDate(),
    data_fim: getDefaultEndDate(),
    tipo: "",
  });

  async function loadData(currentFilters = filtros) {
    setIsLoading(true);
    setError("");

    try {
      const [usuariosData, relatorioData] = await Promise.all([
        getUsuarios(),
        getRelatorioTecnicos(currentFilters),
      ]);

      setUsuarios(usuariosData);
      setRelatorio(relatorioData);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Erro ao carregar relatorio.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;
    setFiltros((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    await loadData(filtros);
  }

  return (
    <section className="space-y-6">
      <header className="rounded-[28px] border border-[var(--border-strong)] bg-[var(--surface-panel)] p-6">
        <p className="text-sm uppercase tracking-[0.24em] text-[var(--text-muted)]">Administracao</p>
        <h2 className="mt-3 font-serif text-3xl text-[var(--text-primary)]">
          Relatorio de atividade por tecnico
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--text-secondary)]">
          Analise movimentacoes por tecnico, periodo e tipo com totalizadores consolidados.
        </p>
      </header>

      <form
        className="grid gap-4 rounded-[28px] border border-[var(--border-strong)] bg-[var(--surface-panel)] p-6 md:grid-cols-2 xl:grid-cols-5"
        onSubmit={handleSubmit}
      >
        <label className="space-y-2 text-sm text-[var(--text-secondary)]">
          <span>Tecnico</span>
          <select
            name="usuario_id"
            value={filtros.usuario_id}
            onChange={handleChange}
            className="w-full rounded-2xl border border-[var(--border-strong)] px-4 py-3 text-[var(--text-primary)]"
            style={{ background: "var(--bg-secondary)", color: "var(--text-primary)" }}
          >
            <option value="">Todos</option>
            {usuarios.map((usuario) => (
              <option key={usuario.id} value={usuario.id}>
                {usuario.nome}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-2 text-sm text-[var(--text-secondary)]">
          <span>Data inicio</span>
          <input
            type="date"
            name="data_inicio"
            value={filtros.data_inicio}
            onChange={handleChange}
            className="w-full rounded-2xl border border-[var(--border-strong)] px-4 py-3 text-[var(--text-primary)]"
            style={{ background: "var(--bg-secondary)", color: "var(--text-primary)" }}
          />
        </label>

        <label className="space-y-2 text-sm text-[var(--text-secondary)]">
          <span>Data fim</span>
          <input
            type="date"
            name="data_fim"
            value={filtros.data_fim}
            onChange={handleChange}
            className="w-full rounded-2xl border border-[var(--border-strong)] px-4 py-3 text-[var(--text-primary)]"
            style={{ background: "var(--bg-secondary)", color: "var(--text-primary)" }}
          />
        </label>

        <label className="space-y-2 text-sm text-[var(--text-secondary)]">
          <span>Tipo</span>
          <select
            name="tipo"
            value={filtros.tipo}
            onChange={handleChange}
            className="w-full rounded-2xl border border-[var(--border-strong)] px-4 py-3 text-[var(--text-primary)]"
            style={{ background: "var(--bg-secondary)", color: "var(--text-primary)" }}
          >
            <option value="">Todos</option>
            <option value="entrada">Entrada</option>
            <option value="saida">Saida</option>
          </select>
        </label>

        <div className="flex items-end">
          <button
            type="submit"
            className="w-full rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90"
          >
            Filtrar
          </button>
        </div>
      </form>

      {error ? (
        <div className="rounded-2xl border border-[#d9654e] bg-[#ffe4dd] px-4 py-3 text-sm text-[#84210f]">
          {error}
        </div>
      ) : null}

      {isLoading ? (
        <p className="text-sm text-[var(--text-secondary)]">Carregando...</p>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-3">
            <article className="rounded-[24px] border border-[var(--border-strong)] bg-[var(--surface-panel)] p-5">
              <p className="text-sm uppercase tracking-[0.16em] text-[var(--text-muted)]">
                Total de movimentacoes
              </p>
              <p className="mt-3 text-4xl text-[var(--text-primary)]">
                {relatorio?.resumo_geral?.total_movimentacoes ?? 0}
              </p>
            </article>
            <article className="rounded-[24px] border border-[var(--border-strong)] bg-[var(--surface-panel)] p-5">
              <p className="text-sm uppercase tracking-[0.16em] text-[var(--text-muted)]">
                Total de entradas
              </p>
              <p className="mt-3 text-4xl text-[#27543a]">
                {relatorio?.resumo_geral?.total_entradas ?? 0}
              </p>
            </article>
            <article className="rounded-[24px] border border-[var(--border-strong)] bg-[var(--surface-panel)] p-5">
              <p className="text-sm uppercase tracking-[0.16em] text-[var(--text-muted)]">
                Total de saidas
              </p>
              <p className="mt-3 text-4xl text-[#84210f]">
                {relatorio?.resumo_geral?.total_saidas ?? 0}
              </p>
            </article>
          </div>

          <div className="space-y-5">
            {(relatorio?.por_tecnico ?? []).map((grupo) => (
              <section
                key={grupo.usuario.id}
                className="rounded-[28px] border border-[var(--border-strong)] bg-[var(--surface-panel)] p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-serif text-2xl text-[var(--text-primary)]">{grupo.usuario.nome}</h3>
                    <p className="mt-1 text-sm text-[var(--text-secondary)]">{grupo.usuario.email}</p>
                  </div>
                  <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] ${grupo.usuario.perfil === "admin" ? "bg-[#efe7ff] text-[#5f3da6]" : "bg-[#d7ead5] text-[#27543a]"}`}>
                    {grupo.usuario.perfil}
                  </span>
                </div>

                <div className="mt-5 overflow-x-auto">
                  <table className="min-w-full border-separate border-spacing-y-3">
                    <thead>
                      <tr className="text-left text-xs uppercase tracking-[0.16em] text-[var(--text-muted)]">
                        <th className="px-4 py-2">Data</th>
                        <th className="px-4 py-2">Produto</th>
                        <th className="px-4 py-2">Tipo</th>
                        <th className="px-4 py-2">Quantidade</th>
                      </tr>
                    </thead>
                    <tbody>
                      {grupo.movimentacoes.map((movimentacao) => (
                        <tr
                          key={movimentacao.id}
                          className="text-sm text-[var(--text-primary)]"
                          style={{ background: "var(--bg-secondary)" }}
                        >
                          <td className="rounded-l-2xl px-4 py-4 text-[var(--text-secondary)]">
                            {formatDate(movimentacao.data)}
                          </td>
                          <td className="px-4 py-4 font-semibold">
                            {movimentacao.produto?.nome}
                            <span className="ml-2 text-xs text-[var(--text-muted)]">
                              {movimentacao.produto?.codigo}
                            </span>
                          </td>
                          <td className="px-4 py-4 text-[var(--text-secondary)]">{movimentacao.tipo}</td>
                          <td className="rounded-r-2xl px-4 py-4 text-[var(--text-secondary)]">
                            {movimentacao.quantidade}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div
                  className="mt-5 rounded-2xl px-4 py-4 text-sm text-[var(--text-secondary)]"
                  style={{ background: "var(--bg-primary)", border: "1px solid var(--border)" }}
                >
                  <span className="font-semibold text-[var(--text-primary)]">Totalizador:</span>{" "}
                  {grupo.total_movimentacoes} movimentacoes, {grupo.total_entradas} entradas e{" "}
                  {grupo.total_saidas} saidas.
                </div>
              </section>
            ))}

            {(relatorio?.por_tecnico ?? []).length === 0 ? (
              <div className="rounded-[28px] border border-[var(--border-strong)] bg-[var(--surface-panel)] p-6 text-sm text-[var(--text-secondary)]">
                Nenhuma movimentacao encontrada para os filtros selecionados.
              </div>
            ) : null}
          </div>
        </>
      )}
    </section>
  );
}
