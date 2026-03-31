"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getPedidos } from "@/services/api";
import { useTheme } from "@/contexts/ThemeContext";
import { estaAutenticado, getUsuario, logout } from "@/services/auth";

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [usuario, setUsuario] = useState<any>(null);
  const [pedidosBadgeCount, setPedidosBadgeCount] = useState(0);
  const [ready, setReady] = useState(false);
  const { tema, alternarTema } = useTheme();

  async function loadPedidosBadge(currentUser: any) {
    if (!currentUser) {
      setPedidosBadgeCount(0);
      return;
    }

    try {
      const status = currentUser.perfil === "admin" ? "pendente" : "aprovado";
      const pedidos = await getPedidos(status);
      setPedidosBadgeCount(Array.isArray(pedidos) ? pedidos.length : 0);
    } catch {
      setPedidosBadgeCount(0);
    }
  }

  useEffect(() => {
    if (!estaAutenticado()) {
      router.replace("/login");
      return;
    }

    const currentUser = getUsuario();
    setUsuario(currentUser);
    setReady(true);
    loadPedidosBadge(currentUser);
  }, [router]);

  useEffect(() => {
    if (!usuario) {
      return undefined;
    }

    function refreshPedidosBadge() {
      loadPedidosBadge(usuario);
    }

    window.addEventListener("pedidos-updated", refreshPedidosBadge);
    window.addEventListener("focus", refreshPedidosBadge);
    const intervalId = window.setInterval(refreshPedidosBadge, 60000);
    refreshPedidosBadge();

    return () => {
      window.removeEventListener("pedidos-updated", refreshPedidosBadge);
      window.removeEventListener("focus", refreshPedidosBadge);
      window.clearInterval(intervalId);
    };
  }, [pathname, usuario]);

  if (!ready) {
    return null;
  }

  const navigationItems =
    usuario?.perfil === "admin"
      ? [
          { href: "/", label: "Dashboard" },
          { href: "/admin/pedidos", label: "Pedidos" },
          { href: "/produtos", label: "Produtos" },
          { href: "/movimentacoes", label: "Movimentacoes" },
          { href: "/produtos/novo", label: "Novo produto" },
          { href: "/movimentacoes/nova", label: "Nova movimentacao" },
          { href: "/admin/usuarios", label: "Usuarios" },
          { href: "/admin/relatorios", label: "Relatorios" },
        ]
      : [
          { href: "/produtos", label: "Estoque" },
          { href: "/pedidos", label: "Pedidos" },
          { href: "/movimentacoes", label: "Meu historico" },
        ];

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <div className="mx-auto flex min-h-screen max-w-7xl flex-col md:flex-row">
        <aside className="border-b border-[var(--border)] bg-[var(--bg-sidebar)] px-5 py-6 md:min-h-screen md:w-72 md:border-b-0 md:border-r">
          <div className="mb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[var(--text-muted)]">
              Estoque Telecom
            </p>
            <h1 className="mt-3 text-2xl font-semibold text-[var(--text-primary)]">
              Painel operacional
            </h1>
            <p className="mt-3 text-sm leading-6 text-[var(--text-secondary)]">
              Navegacao base do sistema para dashboard, produtos e movimentacoes.
            </p>
            {usuario ? (
              <div className="mt-5 rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)] px-4 py-4">
                <p className="text-sm font-semibold text-[var(--text-primary)]">{usuario.nome}</p>
                <p className="mt-1 text-xs uppercase tracking-[0.14em] text-[var(--text-muted)]">
                  {usuario.perfil}
                </p>
              </div>
            ) : null}
          </div>

          <nav className="space-y-2">
            {navigationItems.map((item) => {
              const isActive =
                item.href === "/" ? pathname === item.href : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                    className={`block rounded-2xl border px-4 py-3 text-sm transition ${
                    isActive
                      ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]"
                      : "border-transparent bg-transparent text-[var(--text-secondary)] hover:border-[var(--border)] hover:bg-[var(--surface-elevated)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <span className="flex items-center justify-between gap-3">
                    <span>{item.label}</span>
                    {item.label === "Pedidos" && pedidosBadgeCount > 0 ? (
                      <span className="inline-flex min-w-6 items-center justify-center rounded-full bg-[var(--danger)] px-2 py-1 text-xs font-semibold text-white">
                        {pedidosBadgeCount}
                      </span>
                    ) : null}
                  </span>
                </Link>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={logout}
            className="mt-8 w-full rounded-2xl border border-[var(--border)] px-4 py-3 text-sm font-semibold text-[var(--text-primary)] transition hover:bg-[var(--surface-elevated)]"
          >
            Sair
          </button>

          <button
            type="button"
            onClick={alternarTema}
            className="mt-3 w-full rounded-2xl border border-[var(--border)] px-4 py-3 text-sm font-semibold text-[var(--text-primary)] transition hover:bg-[var(--surface-elevated)]"
          >
            {tema === "escuro" ? "☀️ Tema claro" : "🌙 Tema escuro"}
          </button>
        </aside>

        <main className="flex-1 px-5 py-6 md:px-8 md:py-8">{children}</main>
      </div>
    </div>
  );
}
