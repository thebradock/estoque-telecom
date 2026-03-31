const express = require("express");
const movimentacoesController = require("../controllers/movimentacoesController");

const router = express.Router();

router.get("/movimentacoes/minhas", movimentacoesController.listarMinhas);
router.get("/movimentacoes", movimentacoesController.listar);
router.post("/movimentacoes", movimentacoesController.registrar);

module.exports = router;
