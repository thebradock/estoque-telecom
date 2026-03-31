const express = require("express");
const alertasController = require("../controllers/alertasController");

const router = express.Router();

router.get("/", alertasController.listarAlertas);

module.exports = router;
