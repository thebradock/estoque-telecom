const prisma = require("../prisma");
const { getEstoqueAtual } = require("./estoqueService");

async function calcularPrevisao(produtoId) {
  const dataLimite = new Date();
  dataLimite.setDate(dataLimite.getDate() - 30);

  const [estoqueAtual, saidas] = await Promise.all([
    getEstoqueAtual(produtoId),
    prisma.movimentacao.findMany({
      where: {
        produto_id: produtoId,
        tipo: "saida",
        data: {
          gte: dataLimite,
        },
      },
      select: {
        quantidade: true,
      },
    }),
  ]);

  const totalSaidas = saidas.reduce((total, movimentacao) => total + movimentacao.quantidade, 0);

  if (totalSaidas === 0) {
    return {
      estoque_atual: estoqueAtual,
      consumo_diario: 0,
      dias_restantes: null,
    };
  }

  const consumoDiario = totalSaidas / 30;
  const diasRestantes = Number((estoqueAtual / consumoDiario).toFixed(1));

  return {
    estoque_atual: estoqueAtual,
    consumo_diario: consumoDiario,
    dias_restantes: diasRestantes,
  };
}

module.exports = {
  calcularPrevisao,
};
