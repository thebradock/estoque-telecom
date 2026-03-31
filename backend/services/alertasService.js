const prisma = require("../lib/prisma");
const { getEstoqueAtual } = require("./estoqueService");
const { calcularPrevisao } = require("./previsaoService");

async function gerarAlertas(produtoId) {
  const produto = await prisma.produto.findUnique({
    where: {
      id: produtoId,
    },
  });

  if (!produto) {
    return null;
  }

  const [estoqueAtual, previsao] = await Promise.all([
    getEstoqueAtual(produtoId),
    calcularPrevisao(produtoId),
  ]);

  const motivos = [];

  if (estoqueAtual <= produto.estoque_minimo) {
    motivos.push("Estoque atual igual ou abaixo do estoque minimo.");
  }

  if (previsao.dias_restantes !== null && previsao.dias_restantes < 7) {
    motivos.push("Previsao de ruptura em menos de 7 dias.");
  }

  return {
    critico: motivos.length > 0,
    motivo: motivos.join(" "),
    estoque_atual: estoqueAtual,
    dias_restantes: previsao.dias_restantes,
  };
}

async function listarAlertasAtivos() {
  const produtos = await prisma.produto.findMany({
    orderBy: {
      id: "asc",
    },
  });

  const alertas = await Promise.all(
    produtos.map(async (produto) => {
      const alerta = await gerarAlertas(produto.id);

      if (!alerta || !alerta.critico) {
        return null;
      }

      return {
        ...produto,
        estoque_atual: alerta.estoque_atual,
        dias_restantes: alerta.dias_restantes,
        motivo: alerta.motivo,
      };
    })
  );

  return alertas.filter(Boolean);
}

module.exports = {
  gerarAlertas,
  listarAlertasAtivos,
};
