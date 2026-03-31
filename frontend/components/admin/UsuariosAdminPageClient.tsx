"use client";

import { useEffect, useState } from "react";
import { atualizarUsuario, criarUsuario, getUsuarios, toggleAtivoUsuario } from "@/services/api";

const perfis = ["admin", "tecnico"];

export default function UsuariosAdminPageClient() {
  const [usuarios, setUsuarios] = useState([]);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    nome: "",
    email: "",
    senha: "",
    perfil: "tecnico",
  });

  async function loadUsuarios() {
    setIsLoading(true);
    setError("");

    try {
      const data = await getUsuarios();
      setUsuarios(data);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Erro ao carregar usuarios.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadUsuarios();
  }, []);

  function resetForm() {
    setFormData({
      nome: "",
      email: "",
      senha: "",
      perfil: "tecnico",
    });
    setEditingId(null);
    setShowForm(false);
  }

  function handleEdit(usuario) {
    setEditingId(usuario.id);
    setShowForm(true);
    setFormData({
      nome: usuario.nome,
      email: usuario.email,
      senha: "",
      perfil: usuario.perfil,
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setStatus("");

    try {
      if (editingId) {
        await atualizarUsuario(editingId, {
          nome: formData.nome,
          email: formData.email,
          perfil: formData.perfil,
        });
        setStatus("Usuario atualizado com sucesso.");
      } else {
        await criarUsuario(formData);
        setStatus("Usuario criado com sucesso.");
      }

      resetForm();
      await loadUsuarios();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Erro ao salvar usuario.");
    }
  }

  async function handleToggle(usuarioId) {
    setError("");
    setStatus("");

    try {
      await toggleAtivoUsuario(usuarioId);
      setStatus("Status do usuario atualizado com sucesso.");
      await loadUsuarios();
    } catch (toggleError) {
      setError(toggleError instanceof Error ? toggleError.message : "Erro ao atualizar status.");
    }
  }

  return (
    <section className="space-y-6">
      <header className="rounded-[28px] border border-[var(--border-strong)] bg-[var(--surface-panel)] p-6">
        <p className="text-sm uppercase tracking-[0.24em] text-[var(--text-muted)]">Administracao</p>
        <h2 className="mt-3 font-serif text-3xl text-[var(--text-primary)]">Usuarios do sistema</h2>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--text-secondary)]">
          Gerencie acessos, perfis e ativacao das contas internas.
        </p>
      </header>

      <div className="rounded-[28px] border border-[var(--border-strong)] bg-[var(--surface-panel)] p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-serif text-2xl text-[var(--text-primary)]">Equipe cadastrada</h3>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              {isLoading ? "Carregando..." : `${usuarios.length} usuario(s) carregado(s)`}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setShowForm((current) => !current);
              if (showForm) {
                resetForm();
              }
            }}
            className="rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90"
          >
            Novo usuario
          </button>
        </div>

        {showForm ? (
          <form className="mb-6 grid gap-4 rounded-2xl p-5 md:grid-cols-2" style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)" }} onSubmit={handleSubmit}>
            <label className="space-y-2 text-sm text-[var(--text-secondary)]">
              <span>Nome</span>
              <input
                value={formData.nome}
                onChange={(event) => setFormData((current) => ({ ...current, nome: event.target.value }))}
                className="w-full rounded-2xl border border-[var(--border-strong)] px-4 py-3 text-[var(--text-primary)]"
                style={{ background: "var(--bg-secondary)", color: "var(--text-primary)" }}
                required
              />
            </label>

            <label className="space-y-2 text-sm text-[var(--text-secondary)]">
              <span>Email</span>
              <input
                type="email"
                value={formData.email}
                onChange={(event) => setFormData((current) => ({ ...current, email: event.target.value }))}
                className="w-full rounded-2xl border border-[var(--border-strong)] px-4 py-3 text-[var(--text-primary)]"
                style={{ background: "var(--bg-secondary)", color: "var(--text-primary)" }}
                required
              />
            </label>

            {!editingId ? (
              <label className="space-y-2 text-sm text-[var(--text-secondary)]">
                <span>Senha</span>
                <input
                  type="password"
                  value={formData.senha}
                  onChange={(event) => setFormData((current) => ({ ...current, senha: event.target.value }))}
                  className="w-full rounded-2xl border border-[var(--border-strong)] px-4 py-3 text-[var(--text-primary)]"
                  style={{ background: "var(--bg-secondary)", color: "var(--text-primary)" }}
                  required
                />
              </label>
            ) : null}

            <label className="space-y-2 text-sm text-[var(--text-secondary)]">
              <span>Perfil</span>
              <select
                value={formData.perfil}
                onChange={(event) => setFormData((current) => ({ ...current, perfil: event.target.value }))}
                className="w-full rounded-2xl border border-[var(--border-strong)] px-4 py-3 text-[var(--text-primary)]"
                style={{ background: "var(--bg-secondary)", color: "var(--text-primary)" }}
              >
                {perfis.map((perfil) => (
                  <option key={perfil} value={perfil}>
                    {perfil}
                  </option>
                ))}
              </select>
            </label>

            <div className="md:col-span-2 flex gap-3">
              <button
                type="submit"
                className="rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90"
              >
                {editingId ? "Salvar alteracoes" : "Criar usuario"}
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="rounded-full border border-[var(--border-strong)] px-5 py-3 text-sm font-semibold text-[var(--text-primary)]"
              >
                Cancelar
              </button>
            </div>
          </form>
        ) : null}

        {error ? (
          <div className="mb-4 rounded-2xl border px-4 py-3 text-sm" style={{ background: "color-mix(in srgb, var(--danger) 12%, transparent)", color: "var(--danger)", borderColor: "var(--danger)" }}>
            {error}
          </div>
        ) : null}

        {status ? (
          <div className="mb-4 rounded-2xl border px-4 py-3 text-sm" style={{ background: "color-mix(in srgb, var(--success) 12%, transparent)", color: "var(--success)", borderColor: "var(--success)" }}>
            {status}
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
                  <th className="px-4 py-2">Email</th>
                  <th className="px-4 py-2">Perfil</th>
                  <th className="px-4 py-2">Status</th>
                  <th className="px-4 py-2">Acoes</th>
                </tr>
              </thead>
              <tbody>
                {usuarios.map((usuario) => (
                  <tr key={usuario.id} className="text-sm text-[var(--text-primary)]" style={{ background: "var(--bg-secondary)" }}>
                    <td className="rounded-l-2xl px-4 py-4 font-semibold">{usuario.nome}</td>
                    <td className="px-4 py-4 text-[var(--text-secondary)]">{usuario.email}</td>
                    <td className="px-4 py-4">
                      <span className="inline-flex rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em]" style={usuario.perfil === "admin" ? { background: "color-mix(in srgb, var(--accent) 16%, transparent)", color: "var(--accent)" } : { background: "var(--badge-ok-bg)", color: "var(--badge-ok-text)" }}>
                        {usuario.perfil}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <span className="inline-flex rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em]" style={usuario.ativo ? { background: "var(--badge-ok-bg)", color: "var(--badge-ok-text)" } : { background: "var(--surface-elevated)", color: "var(--text-secondary)" }}>
                        {usuario.ativo ? "Ativo" : "Inativo"}
                      </span>
                    </td>
                    <td className="rounded-r-2xl px-4 py-4">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => handleEdit(usuario)}
                          className="inline-flex rounded-full border border-[var(--border-strong)] px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-primary)]"
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggle(usuario.id)}
                          className="inline-flex rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em]"
                          style={{ borderColor: "var(--danger)", color: "var(--danger)" }}
                        >
                          {usuario.ativo ? "Desativar" : "Ativar"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
