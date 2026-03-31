const prisma = require("../lib/prisma");
const { getEstoqueAtual } = require("./estoqueService");

async function calcularPrevisao(produtoId) {
  const dataInicio = new Date();
  dataInicio.setDate(dataInicio.getDate() - 30);

  const [estoqueAtual, totalSaidas] = await Promise.all([
    getEstoqueAtual(produtoId),
    prisma.movimentacao.aggregate({
      _sum: {
        quantidade: true,
      },
      where: {
        produto_id: produtoId,
        tipo: "saida",
        data: {
          gte: dataInicio,
        },
      },
    }),
  ]);

  const totalSaidas30Dias = totalSaidas._sum.quantidade || 0;
  const consumoDiario = totalSaidas30Dias / 30;

  if (totalSaidas30Dias === 0) {
    return {
      consumo_diario: 0,
      dias_restantes: null,
    };
  }

  return {
    consumo_diario: consumoDiario,
    dias_restantes: estoqueAtual / consumoDiario,
  };
}

module.exports = {
  calcularPrevisao,
};
