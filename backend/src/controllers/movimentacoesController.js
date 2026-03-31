const prisma = require("../prisma");
const { getEstoqueAtual } = require("../services/estoqueService");
const { invalidarCache } = require("../services/iaService");
const { produtosLiberados } = require("../services/permissaoService");

function errorResponse(response, status, mensagem) {
  return response.status(status).json({ erro: mensagem });
}

function parseInteger(value) {
  if (typeof value === "number" && Number.isInteger(value)) {
    return value;
  }

  if (typeof value !== "string" || !/^-?\d+$/.test(value.trim())) {
    return null;
  }

  const parsedValue = Number(value);

  return Number.isInteger(parsedValue) ? parsedValue : null;
}

async function listar(request, response) {
  const produtoIdParam = request.query.produto_id;
  let produtoId;

  if (produtoIdParam !== undefined) {
    produtoId = parseInteger(produtoIdParam);

    if (!produtoId || produtoId <= 0) {
      return errorResponse(response, 400, "produto_id deve ser um inteiro maior que zero.");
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
        produto: {
          select: {
            nome: true,
            codigo: true,
            unidade: true,
          },
        },
        usuario: {
          select: {
            nome: true,
            email: true,
            perfil: true,
          },
        },
      },
      orderBy: {
        data: "desc",
      },
    });

    return response.status(200).json(movimentacoes);
  } catch (error) {
    console.error(error);
    return errorResponse(response, 500, "Erro interno do servidor.");
  }
}

async function listarMinhas(request, response) {
  try {
    const movimentacoes = await prisma.movimentacao.findMany({
      where: {
        usuario_id: request.usuario.id,
      },
      include: {
        produto: {
          select: {
            nome: true,
            codigo: true,
            unidade: true,
          },
        },
        usuario: {
          select: {
            nome: true,
            email: true,
            perfil: true,
          },
        },
      },
      orderBy: {
        data: "desc",
      },
    });

    return response.status(200).json(movimentacoes);
  } catch (error) {
    console.error(error);
    return errorResponse(response, 500, "Erro interno do servidor.");
  }
}

async function registrar(request, response) {
  const produtoId = parseInteger(request.body.produto_id);
  const quantidade = parseInteger(request.body.quantidade);
  const tipo = typeof request.body.tipo === "string" ? request.body.tipo.trim().toLowerCase() : "";
  const usuario_id = request.usuario.id;
  const responsavelInformado =
    typeof request.body.responsavel === "string" ? request.body.responsavel.trim() : "";
  const responsavel = responsavelInformado || request.usuario.nome;
  const data = request.body.data ? new Date(request.body.data) : new Date();

  if (!produtoId || produtoId <= 0) {
    return errorResponse(response, 400, "produto_id e obrigatorio e deve ser um inteiro maior que zero.");
  }

  if (tipo !== "entrada" && tipo !== "saida") {
    return errorResponse(response, 400, "Tipo invalido. Use 'entrada' ou 'saida'.");
  }

  if (!Number.isInteger(quantidade) || quantidade <= 0) {
    return errorResponse(response, 400, "Quantidade deve ser um numero inteiro maior que zero.");
  }

  if (tipo === "saida" && !responsavel) {
    return errorResponse(response, 400, "O campo responsavel e obrigatorio para saidas.");
  }

  if (Number.isNaN(data.getTime())) {
    return errorResponse(response, 400, "data invalida.");
  }

  try {
    const produto = await prisma.produto.findUnique({
      where: {
        id: produtoId,
      },
    });

    if (!produto) {
      return errorResponse(response, 404, "Produto nao encontrado.");
    }

    if (tipo === "saida") {
      if (request.usuario.perfil === "tecnico") {
        const produtosPermitidos = await produtosLiberados(request.usuario.id);

        if (!produtosPermitidos.includes(produtoId)) {
          return errorResponse(
            response,
            403,
            "Produto nao liberado para retirada. Crie um pedido primeiro."
          );
        }
      }

      const estoqueAtual = await getEstoqueAtual(produtoId);

      if (estoqueAtual - quantidade < 0) {
        return errorResponse(
          response,
          400,
          `Estoque insuficiente. Estoque atual: ${estoqueAtual} unidades.`
        );
      }
    }

    const movimentacao = await prisma.movimentacao.create({
      data: {
        produto_id: produtoId,
        usuario_id,
        tipo,
        quantidade,
        responsavel,
        data,
      },
      include: {
        produto: {
          select: {
            nome: true,
            codigo: true,
            unidade: true,
          },
        },
        usuario: {
          select: {
            nome: true,
            email: true,
            perfil: true,
          },
        },
      },
    });

    invalidarCache(produtoId);

    return response.status(201).json(movimentacao);
  } catch (error) {
    console.error(error);
    return response.status(500).json({ erro: "Erro interno do servidor." });
  }
}

module.exports = {
  listar,
  listarMinhas,
  registrar,
};
