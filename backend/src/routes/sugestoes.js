const express = require("express");
const { listar, listarPorProduto } = require("../controllers/sugestoesController");

const router = express.Router();

router.get("/sugestoes", listar);
router.get("/sugestoes/:produto_id", listarPorProduto);

module.exports = router;
