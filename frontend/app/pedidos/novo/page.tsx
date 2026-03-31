import NovoPedidoPageClient from "@/components/pedidos/NovoPedidoPageClient";

export default function NovoPedidoPage({
  searchParams,
}: {
  searchParams?: {
    produto_id?: string;
  };
}) {
  return <NovoPedidoPageClient initialProdutoId={searchParams?.produto_id ?? ""} />;
}
