const prisma = require("../prisma");

async function getEstoqueAtual(produtoId) {
  const movimentacoes = await prisma.movimentacao.findMany({
    where: {
      produto_id: produtoId,
    },
    select: {
      tipo: true,
      quantidade: true,
    },
  });

  return movimentacoes.reduce((saldo, movimentacao) => {
    if (movimentacao.tipo === "entrada") {
      return saldo + movimentacao.quantidade;
    }

    if (movimentacao.tipo === "saida") {
      return saldo - movimentacao.quantidade;
    }

    return saldo;
  }, 0);
}

module.exports = {
  getEstoqueAtual,
};
