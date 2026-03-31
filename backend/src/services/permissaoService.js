const prisma = require("../prisma");

async function produtosLiberados(usuario_id) {
  const pedidos = await prisma.pedido.findMany({
    where: {
      usuario_id,
      status: "aprovado",
    },
    select: {
      itens: {
        select: {
          produto_id: true,
        },
      },
    },
  });

  return [...new Set(pedidos.flatMap((pedido) => pedido.itens.map((item) => item.produto_id)))];
}

module.exports = {
  produtosLiberados,
};
