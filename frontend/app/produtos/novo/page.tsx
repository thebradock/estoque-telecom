"use client";

import { Suspense, useEffect } from "react";
import { useRouter } from "next/navigation";
import ProductForm from "@/components/products/ProductForm";
import { getUsuario } from "@/services/auth";

export default function NovoProdutoPage() {
  const router = useRouter();

  useEffect(() => {
    const usuario = getUsuario();

    if (usuario?.perfil === "tecnico") {
      router.replace("/produtos");
    }
  }, [router]);

  const usuario = getUsuario();

  if (usuario?.perfil === "tecnico") {
    return null;
  }

  return (
    <Suspense
      fallback={
        <section className="space-y-6">
          <div className="rounded-[28px] border border-[var(--border-strong)] bg-[var(--surface-panel)] p-6">
            <p className="text-sm text-[var(--text-secondary)]">Carregando formulario...</p>
          </div>
        </section>
      }
    >
      <ProductForm />
    </Suspense>
  );
}
