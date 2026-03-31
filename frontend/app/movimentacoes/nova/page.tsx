"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import MovementForm from "@/components/movements/MovementForm";
import { getUsuario } from "@/services/auth";

export default function NovaMovimentacaoPage({
  searchParams,
}: {
  searchParams?: {
    produto_id?: string;
    tipo?: string;
  };
}) {
  const router = useRouter();

  useEffect(() => {
    const usuario = getUsuario();

    if (usuario?.perfil === "tecnico") {
      router.replace("/pedidos");
    }
  }, [router]);

  const usuario = getUsuario();

  if (usuario?.perfil === "tecnico") {
    return null;
  }

  return (
    <MovementForm
      initialProdutoId={searchParams?.produto_id ?? ""}
      initialTipo={searchParams?.tipo === "saida" ? "saida" : "entrada"}
    />
  );
}
