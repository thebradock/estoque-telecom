require("dotenv").config();

if (!process.env.OPENAI_API_KEY) {
  console.warn("⚠ OPENAI_API_KEY não configurada. Sugestões de IA estarão indisponíveis.");
}

const cors = require("cors");
const express = require("express");
const alertasRoutes = require("./routes/alertas");
const dashboardRoutes = require("./routes/dashboard");
const movimentacoesRoutes = require("./routes/movimentacoes");
const produtosRoutes = require("../routes/produtos");
const sugestoesRoutes = require("./routes/sugestoes");
const authRoutes = require("./routes/auth");
const usuariosRoutes = require("./routes/usuarios");
const relatoriosRoutes = require("./routes/relatorios");
const pedidosRoutes = require("./routes/pedidos");
const cacheService = require("./services/cacheService");
const { autenticar, apenasAdmin } = require("./middlewares/auth");

const app = express();
const port = Number(process.env.PORT) || 3001;

app.use(cors());
app.use(express.json());

app.get("/api/health", (_request, response) => {
  response.status(200).json({ status: "ok" });
});

app.get("/health", (_request, response) => {
  response.status(200).json({ status: "ok" });
});

app.get("/api/cache/info", (_request, response) => {
  response.json(cacheService.info());
});

app.delete("/api/cache", apenasAdmin, (_request, response) => {
  cacheService.clear();
  response.json({ mensagem: "Cache limpo com sucesso." });
});

app.use("/api/produtos", autenticar);
app.use("/api/movimentacoes", autenticar);
app.use("/api/alertas", autenticar);
app.use("/api/dashboard", autenticar);
app.use("/api/sugestoes", autenticar);
app.use("/api/cache", autenticar);
app.use("/api/usuarios", autenticar);

app.use("/api/produtos", produtosRoutes);
app.use("/api", alertasRoutes);
app.use("/api", dashboardRoutes);
app.use("/api", movimentacoesRoutes);
app.use("/api", sugestoesRoutes);
app.use("/api", authRoutes);
app.use("/api", usuariosRoutes);
app.use("/api", autenticar, relatoriosRoutes);
app.use("/api", autenticar, pedidosRoutes);

app.use((request, response) => {
  response.status(404).json({
    erro: `Rota nao encontrada: ${request.method} ${request.originalUrl}`,
  });
});

app.use((error, _request, response, _next) => {
  console.error(error);
  response.status(500).json({
    erro: "Erro interno do servidor.",
  });
});

if (require.main === module) {
  app.listen(port, () => {
    console.log(`Servidor rodando na porta ${port}`);
  });
}

module.exports = app;
