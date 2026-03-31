"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { estaAutenticado, getUsuario } from "@/services/auth";

export default function RotaProtegida({ children, perfil = null }) {
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!estaAutenticado()) {
      router.replace("/login");
      return;
    }

    const usuario = getUsuario();

    if (perfil && usuario?.perfil !== perfil) {
      if (typeof window !== "undefined") {
        sessionStorage.setItem("flash_erro", "Acesso restrito.");
      }

      router.replace("/");
      return;
    }

    setReady(true);
  }, [perfil, router]);

  if (!ready) {
    return <p className="px-6 py-8 text-sm text-[var(--text-secondary)]">Carregando...</p>;
  }

  return children;
}
