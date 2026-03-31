const express = require("express");
const movimentacoesController = require("../controllers/movimentacoesController");

const router = express.Router();

router.get("/", movimentacoesController.listarMovimentacoes);
router.post("/", movimentacoesController.criarMovimentacao);

module.exports = router;
