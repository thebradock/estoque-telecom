const prisma = require("../prisma");
const { gerarAlerta } = require("../services/alertasService");

async function getDashboard(_request, response) {
  try {
    const produtos = await prisma.produto.findMany();

    const produtosResumo = await Promise.all(
      produtos.map(async (produto) => {
        const alerta = await gerarAlerta(produto);

        return {
          id: produto.id,
          nome: produto.nome,
          codigo: produto.codigo,
          categoria: produto.categoria,
          unidade: produto.unidade,
          estoque_minimo: produto.estoque_minimo,
          estoque_atual: alerta.estoque_atual,
          consumo_diario: alerta.consumo_diario,
          dias_restantes: alerta.dias_restantes,
          critico: alerta.critico,
          motivo: alerta.motivo,
        };
      })
    );

    produtosResumo.sort((a, b) => {
      if (a.critico !== b.critico) {
        return a.critico ? -1 : 1;
      }

      return a.nome.localeCompare(b.nome, "pt-BR");
    });

    const totalItensCriticos = produtosResumo.filter((produto) => produto.critico).length;

    return response.status(200).json({
      total_produtos: produtos.length,
      total_itens_criticos: totalItensCriticos,
      produtos_resumo: produtosResumo,
    });
  } catch (error) {
    console.error(error);
    return response.status(500).json({
      erro: "Erro interno do servidor.",
    });
  }
}

module.exports = {
  getDashboard,
};
