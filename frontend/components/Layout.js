"use client";

import { usePathname } from "next/navigation";
import AppShell from "@/components/layout/AppShell";
import RotaProtegida from "@/components/RotaProtegida";

export default function Layout({ children }) {
  const pathname = usePathname();

  if (pathname === "/login") {
    return children;
  }

  return (
    <RotaProtegida>
      <AppShell>{children}</AppShell>
    </RotaProtegida>
  );
}
