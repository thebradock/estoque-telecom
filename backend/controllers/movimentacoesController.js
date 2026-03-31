const prisma = require("../lib/prisma");
const { getEstoqueAtual } = require("../services/estoqueService");

function parsePositiveInteger(value) {
  if (!/^\d+$/.test(String(value).trim())) {
    return null;
  }

  const parsedValue = Number(value);

  if (Number.isNaN(parsedValue) || parsedValue <= 0) {
    return null;
  }

  return parsedValue;
}

function buildSaldoError(response) {
  return response.status(400).json({
    error: "Quantidade indisponivel para saida. O saldo ficaria negativo.",
  });
}

function validateMovimentacaoPayload(body) {
  const produtoId = parsePositiveInteger(body.produto_id);
  const quantidade = parsePositiveInteger(body.quantidade);
  const tipo = typeof body.tipo === "string" ? body.tipo.trim().toLowerCase() : "";
  const responsavel = typeof body.responsavel === "string" ? body.responsavel.trim() : "";
  const dataInformada = body.data ? new Date(body.data) : new Date();

  if (!produtoId) {
    return {
      valid: false,
      error: "produto_id deve ser um inteiro positivo.",
    };
  }

  if (tipo !== "entrada" && tipo !== "saida") {
    return {
      valid: false,
      error: 'tipo deve ser "entrada" ou "saida".',
    };
  }

  if (!quantidade) {
    return {
      valid: false,
      error: "quantidade deve ser um inteiro positivo.",
    };
  }

  if (tipo === "saida" && !responsavel) {
    return {
      valid: false,
      error: "responsavel e obrigatorio para movimentacoes de saida.",
    };
  }

  if (Number.isNaN(dataInformada.getTime())) {
    return {
      valid: false,
      error: "data invalida.",
    };
  }

  return {
    valid: true,
    data: {
      produto_id: produtoId,
      tipo,
      quantidade,
      responsavel,
      data: dataInformada,
    },
  };
}

function handlePrismaError(error, response) {
  console.error(error);

  return response.status(500).json({
    error: "Erro interno do servidor.",
  });
}

async function listarMovimentacoes(request, response) {
  const produtoIdParam = request.query.produto_id;
  let produtoId;

  if (produtoIdParam !== undefined) {
    produtoId = parsePositiveInteger(produtoIdParam);

    if (!produtoId) {
      return response.status(400).json({
        error: "produto_id deve ser um inteiro positivo.",
      });
    }
  }

  try {
    const movimentacoes = await prisma.movimentacao.findMany({
      where: produtoId
        ? {
            produto_id: produtoId,
          }
        : undefined,
      include: {
        produto: true,
      },
      orderBy: [{ data: "desc" }, { id: "desc" }],
    });

    return response.status(200).json(movimentacoes);
  } catch (error) {
    return handlePrismaError(error, response);
  }
}

async function criarMovimentacao(request, response) {
  const validation = validateMovimentacaoPayload(request.body);

  if (!validation.valid) {
    return response.status(400).json({
      error: validation.error,
    });
  }

  try {
    const movimentacao = await prisma.$transaction(async (tx) => {
      const produto = await tx.produto.findUnique({
        where: {
          id: validation.data.produto_id,
        },
      });

      if (!produto) {
        return null;
      }

      if (validation.data.tipo === "saida") {
        const saldoAtual = await getEstoqueAtual(validation.data.produto_id, tx);

        if (saldoAtual - validation.data.quantidade < 0) {
          throw new Error("SALDO_NEGATIVO");
        }
      }

      return tx.movimentacao.create({
        data: validation.data,
        include: {
          produto: true,
        },
      });
    });

    if (!movimentacao) {
      return response.status(404).json({
        error: "Produto nao encontrado.",
      });
    }

    return response.status(201).json(movimentacao);
  } catch (error) {
    if (error.message === "SALDO_NEGATIVO") {
      return buildSaldoError(response);
    }

    return handlePrismaError(error, response);
  }
}

module.exports = {
  listarMovimentacoes,
  criarMovimentacao,
};
