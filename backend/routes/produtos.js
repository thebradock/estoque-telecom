const express = require("express");
const produtosController = require("../controllers/produtosController");
const { apenasAdmin } = require("../src/middlewares/auth");

const router = express.Router();

router.get("/", produtosController.listarProdutos);
router.get("/liberados", produtosController.listarProdutosLiberados);
router.get("/:id/estoque", produtosController.buscarEstoqueProduto);
router.get("/:id", produtosController.buscarProdutoPorId);
router.post("/", produtosController.criarProduto);
router.put("/:id", produtosController.atualizarProduto);
router.delete("/:id", apenasAdmin, produtosController.removerProduto);

module.exports = router;
