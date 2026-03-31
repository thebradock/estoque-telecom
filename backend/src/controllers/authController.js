const authService = require("../services/authService");

async function login(request, response) {
  const { email, senha } = request.body || {};

  if (!email || !senha) {
    return response.status(400).json({
      erro: "Email e senha são obrigatórios.",
    });
  }

  try {
    const resultado = await authService.login(String(email).trim(), String(senha));
    return response.status(200).json(resultado);
  } catch (error) {
    return response.status(401).json({
      erro: error.message,
    });
  }
}

function me(request, response) {
  if (!request.usuario) {
    return response.status(401).json({
      erro: "Não autenticado.",
    });
  }

  return response.status(200).json(request.usuario);
}

module.exports = {
  login,
  me,
};
