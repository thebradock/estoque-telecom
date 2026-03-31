const prisma = require("../lib/prisma");
const { calcularPrevisao } = require("../src/services/previsaoService");
const { getEstoqueAtual } = require("../src/services/estoqueService");
const { produtosLiberados } = require("../src/services/permissaoService");

function parseProdutoId(id) {
  if (!/^\d+$/.test(String(id).trim())) {
    return null;
  }

  const parsedId = Number(id);

  if (Number.isNaN(parsedId) || parsedId <= 0) {
    return null;
  }

  return parsedId;
}

function validateProdutoPayload(body) {
  const unidadesPermitidas = ["unidade", "metro", "km", "bobina", "rolo", "caixa"];
  const nome = typeof body.nome === "string" ? body.nome.trim() : "";
  const codigo = typeof body.codigo === "string" ? body.codigo.trim() : "";
  const categoria = typeof body.categoria === "string" ? body.categoria.trim() : "";
  const unidade =
    typeof body.unidade === "string" && body.unidade.trim() ? body.unidade.trim() : "unidade";
  const estoqueMinimoBruto =
    typeof body.estoque_minimo === "number"
      ? body.estoque_minimo
      : typeof body.estoque_minimo === "string" &&
          /^-?\d+(\.\d+)?$/.test(body.estoque_minimo.trim())
        ? Number(body.estoque_minimo)
        : null;

  if (!nome || !codigo || !categoria) {
    return {
      valid: false,
      error: "nome, codigo e categoria sao obrigatorios.",
    };
  }

  if (estoqueMinimoBruto === null || Number.isNaN(estoqueMinimoBruto) || estoqueMinimoBruto < 0) {
    return {
      valid: false,
      error: "Estoque minimo deve ser um numero inteiro maior ou igual a zero.",
    };
  }

  if (!unidadesPermitidas.includes(unidade)) {
    return {
      valid: false,
      error: "Unidade invalida.",
    };
  }

  const estoqueMinimo =
    unidade === "km" ? Math.round(estoqueMinimoBruto * 1000) : estoqueMinimoBruto;

  if (!Number.isInteger(estoqueMinimo) || estoqueMinimo < 0) {
    return {
      valid: false,
      error: "Estoque minimo deve ser um numero inteiro maior ou igual a zero.",
    };
  }

  return {
    valid: true,
    data: {
      nome,
      codigo,
      categoria,
      unidade: unidade === "km" ? "metro" : unidade,
      estoque_minimo: estoqueMinimo,
    },
  };
}

function handlePrismaError(error, response) {
  if (error.code === "P2002") {
    return response.status(409).json({
      erro: "Ja existe um produto com este codigo SKU.",
    });
  }

  console.error(error);

  return response.status(500).json({
    erro: "Erro interno do servidor.",
  });
}

async function listarProdutos(_request, response) {
  try {
    const produtos = await prisma.produto.findMany({
      orderBy: {
        id: "asc",
      },
    });

    return response.status(200).json(produtos);
  } catch (error) {
    return handlePrismaError(error, response);
  }
}

async function listarProdutosLiberados(request, response) {
  try {
    if (request.usuario.perfil === "admin") {
      const produtos = await prisma.produto.findMany({
        orderBy: {
          id: "asc",
        },
      });

      const produtosComEstoque = await Promise.all(
        produtos.map(async (produto) => ({
          ...produto,
          estoque_atual: await getEstoqueAtual(produto.id),
        }))
      );

      return response.status(200).json(produtosComEstoque);
    }

    const idsLiberados = await produtosLiberados(request.usuario.id);

    if (idsLiberados.length === 0) {
      return response.status(200).json([]);
    }

    const produtos = await prisma.produto.findMany({
      where: {
        id: {
          in: idsLiberados,
        },
      },
      orderBy: {
        id: "asc",
      },
    });

    const produtosComEstoque = await Promise.all(
      produtos.map(async (produto) => ({
        ...produto,
        estoque_atual: await getEstoqueAtual(produto.id),
      }))
    );

    return response.status(200).json(produtosComEstoque);
  } catch (error) {
    return handlePrismaError(error, response);
  }
}

async function buscarProdutoPorId(request, response) {
  const produtoId = parseProdutoId(request.params.id);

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
        erro: "Produto nao encontrado.",
      });
    }

    return response.status(200).json(produto);
  } catch (error) {
    return handlePrismaError(error, response);
  }
}

async function buscarEstoqueProduto(request, response) {
  const produtoId = parseProdutoId(request.params.id);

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
        erro: "Produto nao encontrado.",
      });
    }

    const previsao = await calcularPrevisao(produtoId);

    return response.status(200).json({
      ...previsao,
      unidade: produto.unidade,
      critico:
        previsao.estoque_atual <= produto.estoque_minimo ||
        (previsao.dias_restantes !== null && previsao.dias_restantes < 7),
    });
  } catch (error) {
    return handlePrismaError(error, response);
  }
}

async function criarProduto(request, response) {
  const validation = validateProdutoPayload(request.body);

  if (!validation.valid) {
    return response.status(400).json({
      erro: validation.error,
    });
  }

  try {
    const produtoComMesmoCodigo = await prisma.produto.findUnique({
      where: {
        codigo: validation.data.codigo,
      },
    });

    if (produtoComMesmoCodigo) {
      return response.status(409).json({
        erro: "Ja existe um produto com este codigo SKU.",
      });
    }

    const produto = await prisma.produto.create({
      data: validation.data,
    });

    return response.status(201).json(produto);
  } catch (error) {
    return handlePrismaError(error, response);
  }
}

async function atualizarProduto(request, response) {
  const produtoId = parseProdutoId(request.params.id);

  if (!produtoId) {
    return response.status(400).json({
      erro: "ID de produto invalido.",
    });
  }

  const validation = validateProdutoPayload(request.body);

  if (!validation.valid) {
    return response.status(400).json({
      erro: validation.error,
    });
  }

  try {
    const produtoExistente = await prisma.produto.findUnique({
      where: {
        id: produtoId,
      },
    });

    if (!produtoExistente) {
      return response.status(404).json({
        erro: "Produto nao encontrado.",
      });
    }

    const produtoComMesmoCodigo = await prisma.produto.findFirst({
      where: {
        codigo: validation.data.codigo,
        NOT: {
          id: produtoId,
        },
      },
    });

    if (produtoComMesmoCodigo) {
      return response.status(409).json({
        erro: "Ja existe um produto com este codigo SKU.",
      });
    }

    const produto = await prisma.produto.update({
      where: {
        id: produtoId,
      },
      data: validation.data,
    });

    return response.status(200).json(produto);
  } catch (error) {
    return handlePrismaError(error, response);
  }
}

async function removerProduto(request, response) {
  const produtoId = parseProdutoId(request.params.id);

  if (!produtoId) {
    return response.status(400).json({
      erro: "ID de produto invalido.",
    });
  }

  try {
    const produtoExistente = await prisma.produto.findUnique({
      where: {
        id: produtoId,
      },
    });

    if (!produtoExistente) {
      return response.status(404).json({
        erro: "Produto nao encontrado.",
      });
    }

    await prisma.produto.delete({
      where: {
        id: produtoId,
      },
    });

    return response.status(204).send();
  } catch (error) {
    return handlePrismaError(error, response);
  }
}

module.exports = {
  listarProdutos,
  listarProdutosLiberados,
  buscarProdutoPorId,
  buscarEstoqueProduto,
  criarProduto,
  atualizarProduto,
  removerProduto,
};
