const prisma = require("../prisma");
const { gerarAlerta } = require("../services/alertasService");

async function listar(_request, response) {
  try {
    const produtos = await prisma.produto.findMany({
      orderBy: {
        id: "asc",
      },
    });

    const alertas = await Promise.all(produtos.map((produto) => gerarAlerta(produto)));

    return response.status(200).json(alertas.filter((alerta) => alerta.critico));
  } catch (error) {
    console.error(error);
    return response.status(500).json({
      erro: "Erro interno do servidor.",
    });
  }
}

module.exports = {
  listar,
};
