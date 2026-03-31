const bcrypt = require("bcryptjs");
const prisma = require("../prisma");

function sanitizeUsuario(usuario) {
  const { senha_hash, ...safeUsuario } = usuario;
  return safeUsuario;
}

function parseUsuarioId(value) {
  if (!/^\d+$/.test(String(value).trim())) {
    return null;
  }

  const parsedValue = Number(value);
  return Number.isInteger(parsedValue) && parsedValue > 0 ? parsedValue : null;
}

async function listar(_request, response) {
  try {
    const usuarios = await prisma.usuario.findMany({
      orderBy: {
        nome: "asc",
      },
    });

    return response.status(200).json(usuarios.map(sanitizeUsuario));
  } catch (error) {
    console.error(error);
    return response.status(500).json({ erro: "Erro interno do servidor." });
  }
}

async function criar(request, response) {
  const nome = typeof request.body.nome === "string" ? request.body.nome.trim() : "";
  const email = typeof request.body.email === "string" ? request.body.email.trim().toLowerCase() : "";
  const senha = typeof request.body.senha === "string" ? request.body.senha : "";
  const perfil = typeof request.body.perfil === "string" ? request.body.perfil.trim().toLowerCase() : "";

  if (!nome || !email || !senha || !perfil) {
    return response.status(400).json({ erro: "Nome, email, senha e perfil sao obrigatorios." });
  }

  if (senha.length < 6) {
    return response.status(400).json({ erro: "A senha deve ter no minimo 6 caracteres." });
  }

  if (!["admin", "tecnico"].includes(perfil)) {
    return response.status(400).json({ erro: 'Perfil invalido. Use "admin" ou "tecnico".' });
  }

  try {
    const existente = await prisma.usuario.findUnique({ where: { email } });

    if (existente) {
      return response.status(409).json({ erro: "Ja existe um usuario com este email." });
    }

    const senha_hash = await bcrypt.hash(senha, 10);
    const usuario = await prisma.usuario.create({
      data: {
        nome,
        email,
        senha_hash,
        perfil,
      },
    });

    return response.status(201).json(sanitizeUsuario(usuario));
  } catch (error) {
    console.error(error);
    return response.status(500).json({ erro: "Erro interno do servidor." });
  }
}

async function atualizar(request, response) {
  const usuarioId = parseUsuarioId(request.params.id);
  const nome = typeof request.body.nome === "string" ? request.body.nome.trim() : "";
  const email = typeof request.body.email === "string" ? request.body.email.trim().toLowerCase() : "";
  const perfil = typeof request.body.perfil === "string" ? request.body.perfil.trim().toLowerCase() : "";

  if (!usuarioId) {
    return response.status(400).json({ erro: "ID de usuario invalido." });
  }

  if (usuarioId === request.usuario.id) {
    return response.status(400).json({ erro: "Nao e permitido editar a propria conta por este endpoint." });
  }

  if (!nome || !email || !perfil) {
    return response.status(400).json({ erro: "Nome, email e perfil sao obrigatorios." });
  }

  if (!["admin", "tecnico"].includes(perfil)) {
    return response.status(400).json({ erro: 'Perfil invalido. Use "admin" ou "tecnico".' });
  }

  try {
    const usuarioExistente = await prisma.usuario.findUnique({ where: { id: usuarioId } });

    if (!usuarioExistente) {
      return response.status(404).json({ erro: "Usuario nao encontrado." });
    }

    const emailEmUso = await prisma.usuario.findFirst({
      where: {
        email,
        NOT: { id: usuarioId },
      },
    });

    if (emailEmUso) {
      return response.status(409).json({ erro: "Ja existe um usuario com este email." });
    }

    const usuario = await prisma.usuario.update({
      where: { id: usuarioId },
      data: { nome, email, perfil },
    });

    return response.status(200).json(sanitizeUsuario(usuario));
  } catch (error) {
    console.error(error);
    return response.status(500).json({ erro: "Erro interno do servidor." });
  }
}

async function toggleAtivo(request, response) {
  const usuarioId = parseUsuarioId(request.params.id);

  if (!usuarioId) {
    return response.status(400).json({ erro: "ID de usuario invalido." });
  }

  if (usuarioId === request.usuario.id) {
    return response.status(400).json({ erro: "Nao e permitido desativar a propria conta." });
  }

  try {
    const usuarioExistente = await prisma.usuario.findUnique({ where: { id: usuarioId } });

    if (!usuarioExistente) {
      return response.status(404).json({ erro: "Usuario nao encontrado." });
    }

    const usuario = await prisma.usuario.update({
      where: { id: usuarioId },
      data: { ativo: !usuarioExistente.ativo },
    });

    return response.status(200).json(sanitizeUsuario(usuario));
  } catch (error) {
    console.error(error);
    return response.status(500).json({ erro: "Erro interno do servidor." });
  }
}

module.exports = {
  listar,
  criar,
  atualizar,
  toggleAtivo,
};
