import RotaProtegida from "@/components/RotaProtegida";
import RelatoriosAdminPageClient from "@/components/admin/RelatoriosAdminPageClient";

export default function RelatoriosAdminPage() {
  return (
    <RotaProtegida perfil="admin">
      <RelatoriosAdminPageClient />
    </RotaProtegida>
  );
}
