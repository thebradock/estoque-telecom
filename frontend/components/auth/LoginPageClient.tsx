"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { estaAutenticado, login } from "@/services/auth";

export default function LoginPageClient({ sessaoExpirada = false }: { sessaoExpirada?: boolean }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (estaAutenticado()) {
      router.replace("/");
    }
  }, [router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErro("");
    setIsSubmitting(true);

    try {
      await login(email, senha);
      router.replace("/");
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Nao foi possivel fazer login.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--bg-primary)] px-6 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[var(--text-muted)]">
            Estoque Telecom
          </p>
          <h1 className="mt-4 text-4xl font-semibold text-[var(--text-primary)]">Entrar no sistema</h1>
        </div>

        <div className="rounded-[28px] border border-[var(--border)] bg-[var(--bg-secondary)] p-6 shadow-sm">
          {sessaoExpirada ? (
            <div className="mb-5 rounded-2xl border border-[var(--warning)]/40 bg-[color:color-mix(in_srgb,var(--warning)_14%,transparent)] px-4 py-3 text-sm text-[var(--warning)]">
              Sua sessao expirou. Faca login novamente.
            </div>
          ) : null}

          <form className="space-y-5" onSubmit={handleSubmit}>
            <label className="block space-y-2 text-sm text-[var(--text-primary)]">
              <span>Email</span>
              <input
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="w-full rounded-2xl border border-[var(--border)] bg-[var(--bg-secondary)] px-4 py-3 text-[var(--text-primary)] outline-none transition focus:border-[var(--accent)]"
              />
            </label>

            <label className="block space-y-2 text-sm text-[var(--text-primary)]">
              <span>Senha</span>
              <input
                type="password"
                required
                value={senha}
                onChange={(event) => setSenha(event.target.value)}
                className="w-full rounded-2xl border border-[var(--border)] bg-[var(--bg-secondary)] px-4 py-3 text-[var(--text-primary)] outline-none transition focus:border-[var(--accent)]"
              />
            </label>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? "Entrando..." : "Entrar"}
            </button>

            {erro ? <p className="text-sm text-[var(--danger)]">{erro}</p> : null}
          </form>
        </div>
      </div>
    </main>
  );
}
