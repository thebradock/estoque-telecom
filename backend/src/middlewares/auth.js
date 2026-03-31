const jwt = require("jsonwebtoken");

function autenticar(req, res, next) {
  const auth = req.headers.authorization;
  const token = auth && auth.startsWith("Bearer ") ? auth.slice(7) : null;

  if (!token) {
    return res.status(401).json({
      erro: "Token de autenticação não fornecido.",
    });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.usuario = payload;
    return next();
  } catch {
    return res.status(401).json({
      erro: "Token inválido ou expirado.",
    });
  }
}

function apenasAdmin(req, res, next) {
  if (req.usuario?.perfil !== "admin") {
    return res.status(403).json({
      erro: "Acesso restrito a administradores.",
    });
  }

  return next();
}

module.exports = {
  autenticar,
  apenasAdmin,
};
