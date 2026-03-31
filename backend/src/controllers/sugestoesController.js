const prisma = require("../prisma");
const { gerarSugestao, gerarTodasSugestoes } = require("../services/iaService");

function parseProdutoId(value) {
  if (!/^\d+$/.test(String(value).trim())) {
    return null;
  }

  const parsedValue = Number(value);

  return Number.isInteger(parsedValue) && parsedValue > 0 ? parsedValue : null;
}

async function listar(_request, response) {
  try {
    const produtos = await prisma.produto.findMany({
      orderBy: {
        nome: "asc",
      },
    });

    if (produtos.length === 0) {
      return response.status(200).json([]);
    }

    const sugestoes = await gerarTodasSugestoes(produtos);

    return response.status(200).json(sugestoes);
  } catch (error) {
    console.error(error);
    return response.status(500).json({
      erro: "Erro interno do servidor.",
    });
  }
}

async function listarPorProduto(request, response) {
  const produtoId = parseProdutoId(request.params.produto_id);

  if (!produtoId) {
    return response.status(400).json({
      erro: "ID de produto invalido.",
    });
  }

  try {
    const produto = await prisma.produto.findUnique({
      where: {
        id: produtoId,
      },
    });

    if (!produto) {
      return response.status(404).json({
        erro: "Produto não encontrado.",
      });
    }

    let sugestao;

    try {
      sugestao = await gerarSugestao(produto);
    } catch (error) {
      sugestao = {
        produto_id: produto.id,
        nome: produto.nome,
        codigo: produto.codigo,
        sugestao: "Não foi possível gerar sugestão no momento.",
        quantidade_sugerida: null,
        gerado_por_ia: false,
        erro: true,
      };
    }

    return response.status(200).json(sugestao);
  } catch (error) {
    console.error(error);
    return response.status(500).json({
      erro: "Erro interno do servidor.",
    });
  }
}

module.exports = {
  listar,
  listarPorProduto,
};
