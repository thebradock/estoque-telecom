"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import ProductForm from "@/components/products/ProductForm";
import { getUsuario } from "@/services/auth";

export default function EditarProdutoPage({
  params,
}: {
  params: {
    id: string;
  };
}) {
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

  return <ProductForm productId={params.id} />;
}
