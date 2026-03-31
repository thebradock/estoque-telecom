import RotaProtegida from "@/components/RotaProtegida";
import UsuariosAdminPageClient from "@/components/admin/UsuariosAdminPageClient";

export default function UsuariosAdminPage() {
  return (
    <RotaProtegida perfil="admin">
      <UsuariosAdminPageClient />
    </RotaProtegida>
  );
}
