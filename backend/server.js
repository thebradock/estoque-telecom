const app = require("./app");

const port = Number(process.env.PORT) || 3001;

if (require.main === module) {
  app.listen(port, () => {
    console.log(`Servidor rodando na porta ${port}`);
  });
}

module.exports = app;
