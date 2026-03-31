const prisma = require("../prisma");

function parsePositiveInteger(value) {
  if (value === undefined) {
    return null;
  }

  if (!/^\d+$/.test(String(value).trim())) {
    return null;
  }

  const parsedValue = Number(value);
  return Number.isInteger(parsedValue) && parsedValue > 0 ? parsedValue : null;
}

function parseDate(value, endOfDay = false) {
  if (!value) {
    return null;
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  if (endOfDay) {
    date.setHours(23, 59, 59, 999);
  } else {
    date.setHours(0, 0, 0, 0);
  }

  return date;
}

async function relatorioTecnicos(request, response) {
  const usuarioId = parsePositiveInteger(request.query.usuario_id);
  const dataInicio = request.query.data_inicio ? parseDate(request.query.data_inicio) : null;
  const dataFim = request.query.data_fim ? parseDate(request.query.data_fim, true) : null;
  const tipo = request.query.tipo ? String(request.query.tipo).trim().toLowerCase() : "";

  if (request.query.usuario_id !== undefined && !usuarioId) {
    return response.status(400).json({ erro: "usuario_id invalido." });
  }

  if (request.query.data_inicio && !dataInicio) {
    return response.status(400).json({ erro: "data_inicio invalida." });
  }

  if (request.query.data_fim && !dataFim) {
    return response.status(400).json({ erro: "data_fim invalida." });
  }

  if (tipo && !["entrada", "saida"].includes(tipo)) {
    return response.status(400).json({ erro: "tipo invalido. Use entrada ou saida." });
  }

  try {
    const where = {
      ...(usuarioId ? { usuario_id: usuarioId } : {}),
      ...(tipo ? { tipo } : {}),
      ...(dataInicio || dataFim
        ? {
            data: {
              ...(dataInicio ? { gte: dataInicio } : {}),
              ...(dataFim ? { lte: dataFim } : {}),
            },
          }
        : {}),
    };

    const movimentacoes = await prisma.movimentacao.findMany({
      where,
      include: {
        produto: {
          select: {
            id: true,
            nome: true,
            codigo: true,
          },
        },
        usuario: {
          select: {
            id: true,
            nome: true,
            email: true,
            perfil: true,
          },
        },
      },
      orderBy: [{ usuario_id: "asc" }, { data: "desc" }],
    });

    const mapaTecnicos = new Map();

    for (const movimentacao of movimentacoes) {
      if (!movimentacao.usuario) {
        continue;
      }

      const key = movimentacao.usuario.id;

      if (!mapaTecnicos.has(key)) {
        mapaTecnicos.set(key, {
          usuario: movimentacao.usuario,
          total_movimentacoes: 0,
          total_entradas: 0,
          total_saidas: 0,
          movimentacoes: [],
        });
      }

      const grupo = mapaTecnicos.get(key);
      grupo.total_movimentacoes += 1;

      if (movimentacao.tipo === "entrada") {
        grupo.total_entradas += movimentacao.quantidade;
      } else if (movimentacao.tipo === "saida") {
        grupo.total_saidas += movimentacao.quantidade;
      }

      grupo.movimentacoes.push(movimentacao);
    }

    const porTecnico = Array.from(mapaTecnicos.values()).sort((a, b) =>
      a.usuario.nome.localeCompare(b.usuario.nome)
    );

    const resumoGeral = movimentacoes.reduce(
      (acc, movimentacao) => {
        acc.total_movimentacoes += 1;
        if (movimentacao.tipo === "entrada") {
          acc.total_entradas += movimentacao.quantidade;
        } else if (movimentacao.tipo === "saida") {
          acc.total_saidas += movimentacao.quantidade;
        }
        return acc;
      },
      { total_movimentacoes: 0, total_entradas: 0, total_saidas: 0 }
    );

    return response.status(200).json({
      periodo: {
        data_inicio: request.query.data_inicio || null,
        data_fim: request.query.data_fim || null,
      },
      resumo_geral: resumoGeral,
      por_tecnico: porTecnico,
    });
  } catch (error) {
    console.error(error);
    return response.status(500).json({ erro: "Erro interno do servidor." });
  }
}

module.exports = {
  relatorioTecnicos,
};
