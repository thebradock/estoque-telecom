const express = require("express");
const usuariosController = require("../controllers/usuariosController");
const { apenasAdmin } = require("../middlewares/auth");

const router = express.Router();

router.get("/usuarios", apenasAdmin, usuariosController.listar);
router.post("/usuarios", apenasAdmin, usuariosController.criar);
router.put("/usuarios/:id", apenasAdmin, usuariosController.atualizar);
router.patch("/usuarios/:id/ativo", apenasAdmin, usuariosController.toggleAtivo);

module.exports = router;
