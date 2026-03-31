const prisma = require("../prisma");
const { getEstoqueAtual } = require("../services/estoqueService");
const { invalidarCache } = require("../services/iaService");

function parsePedidoId(value) {
  if (!/^\d+$/.test(String(value).trim())) {
    return null;
  }

  const parsedValue = Number(value);
  return Number.isInteger(parsedValue) && parsedValue > 0 ? parsedValue : null;
}

function buildPedidoInclude() {
  return {
    usuario: {
      select: {
        id: true,
        nome: true,
        email: true,
        perfil: true,
      },
    },
    itens: {
      include: {
        produto: {
          select: {
            id: true,
            nome: true,
            codigo: true,
            unidade: true,
          },
        },
      },
    },
  };
}

async function criar(request, response) {
  const itens = Array.isArray(request.body.itens) ? request.body.itens : [];
  const observacao =
    typeof request.body.observacao === "string" && request.body.observacao.trim()
      ? request.body.observacao.trim()
      : null;

  if (itens.length === 0) {
    return response.status(400).json({ erro: "O pedido deve conter ao menos 1 item." });
  }

  const itensNormalizados = itens.map((item) => ({
    produto_id: Number(item.produto_id),
    quantidade: Number(item.quantidade),
  }));

  if (
    itensNormalizados.some(
      (item) =>
        !Number.isInteger(item.produto_id) ||
        item.produto_id <= 0 ||
        !Number.isInteger(item.quantidade) ||
        item.quantidade <= 0
    )
  ) {
    return response.status(400).json({ erro: "Cada item deve ter produto_id valido e quantidade maior que zero." });
  }

  try {
    const produtos = await prisma.produto.findMany({
      where: {
        id: {
          in: itensNormalizados.map((item) => item.produto_id),
        },
      },
      select: {
        id: true,
      },
    });

    if (produtos.length !== new Set(itensNormalizados.map((item) => item.produto_id)).size) {
      return response.status(400).json({ erro: "Um ou mais produtos informados nao existem." });
    }

    const pedido = await prisma.pedido.create({
      data: {
        usuario_id: request.usuario.id,
        observacao,
        itens: {
          create: itensNormalizados.map((item) => ({
            produto_id: item.produto_id,
            quantidade: item.quantidade,
          })),
        },
      },
      include: buildPedidoInclude(),
    });

    return response.status(201).json(pedido);
  } catch (error) {
    console.error(error);
    return response.status(500).json({ erro: "Erro interno do servidor." });
  }
}

async function listar(request, response) {
  const status = request.query.status ? String(request.query.status).trim().toLowerCase() : "";

  if (status && !["pendente", "aprovado", "recusado", "retirado"].includes(status)) {
    return response.status(400).json({ erro: "Status invalido." });
  }

  try {
    const pedidos = await prisma.pedido.findMany({
      where: {
        ...(request.usuario.perfil === "admin" ? {} : { usuario_id: request.usuario.id }),
        ...(status ? { status } : {}),
      },
      include: buildPedidoInclude(),
      orderBy: {
        criado_em: "desc",
      },
    });

    return response.status(200).json(pedidos);
  } catch (error) {
    console.error(error);
    return response.status(500).json({ erro: "Erro interno do servidor." });
  }
}

async function buscarPorId(request, response) {
  const pedidoId = parsePedidoId(request.params.id);

  if (!pedidoId) {
    return response.status(400).json({ erro: "ID de pedido invalido." });
  }

  try {
    const pedido = await prisma.pedido.findUnique({
      where: { id: pedidoId },
      include: buildPedidoInclude(),
    });

    if (!pedido) {
      return response.status(404).json({ erro: "Pedido nao encontrado." });
    }

    if (request.usuario.perfil !== "admin" && pedido.usuario_id !== request.usuario.id) {
      return response.status(403).json({ erro: "Acesso restrito a este pedido." });
    }

    return response.status(200).json(pedido);
  } catch (error) {
    console.error(error);
    return response.status(500).json({ erro: "Erro interno do servidor." });
  }
}

async function aprovar(request, response) {
  const pedidoId = parsePedidoId(request.params.id);

  if (!pedidoId) {
    return response.status(400).json({ erro: "ID de pedido invalido." });
  }

  if (request.usuario.perfil !== "admin") {
    return response.status(403).json({ erro: "Acesso restrito a administradores." });
  }

  try {
    const pedido = await prisma.pedido.findUnique({ where: { id: pedidoId } });

    if (!pedido) {
      return response.status(404).json({ erro: "Pedido nao encontrado." });
    }

    const atualizado = await prisma.pedido.update({
      where: { id: pedidoId },
      data: { status: "aprovado" },
      include: buildPedidoInclude(),
    });

    return response.status(200).json(atualizado);
  } catch (error) {
    console.error(error);
    return response.status(500).json({ erro: "Erro interno do servidor." });
  }
}

async function recusar(request, response) {
  const pedidoId = parsePedidoId(request.params.id);
  const motivo =
    typeof request.body.motivo === "string" && request.body.motivo.trim()
      ? request.body.motivo.trim()
      : null;

  if (!pedidoId) {
    return response.status(400).json({ erro: "ID de pedido invalido." });
  }

  if (request.usuario.perfil !== "admin") {
    return response.status(403).json({ erro: "Acesso restrito a administradores." });
  }

  try {
    const pedido = await prisma.pedido.findUnique({ where: { id: pedidoId } });

    if (!pedido) {
      return response.status(404).json({ erro: "Pedido nao encontrado." });
    }

    const atualizado = await prisma.pedido.update({
      where: { id: pedidoId },
      data: {
        status: "recusado",
        observacao: motivo,
      },
      include: buildPedidoInclude(),
    });

    return response.status(200).json(atualizado);
  } catch (error) {
    console.error(error);
    return response.status(500).json({ erro: "Erro interno do servidor." });
  }
}

async function retirar(request, response) {
  const pedidoId = parsePedidoId(request.params.id);

  if (!pedidoId) {
    return response.status(400).json({ erro: "ID de pedido invalido." });
  }

  try {
    const pedido = await prisma.pedido.findUnique({
      where: { id: pedidoId },
      include: buildPedidoInclude(),
    });

    if (!pedido) {
      return response.status(404).json({ erro: "Pedido nao encontrado." });
    }

    if (pedido.usuario_id !== request.usuario.id) {
      return response.status(403).json({ erro: "Apenas o tecnico dono do pedido pode retirar." });
    }

    if (pedido.status !== "aprovado") {
      return response.status(400).json({ erro: "Somente pedidos aprovados podem ser retirados." });
    }

    for (const item of pedido.itens) {
      const estoqueAtual = await getEstoqueAtual(item.produto_id);

      if (estoqueAtual - item.quantidade < 0) {
        return response.status(400).json({
          erro: `Estoque insuficiente para o produto ${item.produto.nome}. Estoque atual: ${estoqueAtual} unidades.`,
        });
      }
    }

    const atualizado = await prisma.$transaction(async (tx) => {
      for (const item of pedido.itens) {
        await tx.movimentacao.create({
          data: {
            produto_id: item.produto_id,
            quantidade: item.quantidade,
            tipo: "saida",
            responsavel: request.usuario.nome,
            usuario_id: request.usuario.id,
          },
        });
      }

      return tx.pedido.update({
        where: { id: pedidoId },
        data: { status: "retirado" },
        include: buildPedidoInclude(),
      });
    });

    for (const item of pedido.itens) {
      invalidarCache(item.produto_id);
    }

    return response.status(200).json(atualizado);
  } catch (error) {
    console.error(error);
    return response.status(500).json({ erro: "Erro interno do servidor." });
  }
}

module.exports = {
  criar,
  listar,
  buscarPorId,
  aprovar,
  recusar,
  retirar,
};
