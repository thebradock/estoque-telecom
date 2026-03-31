import RotaProtegida from "@/components/RotaProtegida";
import PedidosAdminPageClient from "@/components/admin/PedidosAdminPageClient";

export default function PedidosAdminPage() {
  return (
    <RotaProtegida perfil="admin">
      <PedidosAdminPageClient />
    </RotaProtegida>
  );
}
