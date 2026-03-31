const prisma = require("../lib/prisma");

async function getEstoqueAtual(produtoId, tx = prisma) {
  const [entradas, saidas] = await Promise.all([
    tx.movimentacao.aggregate({
      _sum: {
        quantidade: true,
      },
      where: {
        produto_id: produtoId,
        tipo: "entrada",
      },
    }),
    tx.movimentacao.aggregate({
      _sum: {
        quantidade: true,
      },
      where: {
        produto_id: produtoId,
        tipo: "saida",
      },
    }),
  ]);

  return (entradas._sum.quantidade || 0) - (saidas._sum.quantidade || 0);
}

module.exports = {
  getEstoqueAtual,
};
