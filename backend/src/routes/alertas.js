const express = require("express");
const alertasController = require("../controllers/alertasController");

const router = express.Router();

router.get("/alertas", alertasController.listar);

module.exports = router;
