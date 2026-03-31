const prisma = require("../lib/prisma");
const { getEstoqueAtual } = require("../services/estoqueService");
const { calcularPrevisao } = require("../services/previsaoService");
const { gerarAlertas } = require("../services/alertasService");

async function obterDashboard(_request, response) {
  try {
    const produtos = await prisma.produto.findMany({
      orderBy: {
        id: "asc",
      },
    });

    const produtosResumo = await Promise.all(
      produtos.map(async (produto) => {
        const [estoqueAtual, previsao, alerta] = await Promise.all([
          getEstoqueAtual(produto.id),
          calcularPrevisao(produto.id),
          gerarAlertas(produto.id),
        ]);

        return {
          id: produto.id,
          nome: produto.nome,
          estoque_atual: estoqueAtual,
          consumo_diario: previsao.consumo_diario,
          dias_restantes: previsao.dias_restantes,
          critico: alerta ? alerta.critico : false,
        };
      })
    );

    const totalItensCriticos = produtosResumo.filter((produto) => produto.critico).length;

    return response.status(200).json({
      total_produtos: produtos.length,
      total_itens_criticos: totalItensCriticos,
      produtos_resumo: produtosResumo,
    });
  } catch (error) {
    console.error(error);

    return response.status(500).json({
      error: "Erro interno do servidor.",
    });
  }
}

module.exports = {
  obterDashboard,
};
