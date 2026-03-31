const express = require("express");
const pedidosController = require("../controllers/pedidosController");

const router = express.Router();

router.get("/pedidos", pedidosController.listar);
router.get("/pedidos/:id", pedidosController.buscarPorId);
router.post("/pedidos", pedidosController.criar);
router.patch("/pedidos/:id/aprovar", pedidosController.aprovar);
router.patch("/pedidos/:id/recusar", pedidosController.recusar);
router.patch("/pedidos/:id/retirar", pedidosController.retirar);

module.exports = router;
