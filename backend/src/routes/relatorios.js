const express = require("express");
const { apenasAdmin } = require("../middlewares/auth");
const { relatorioTecnicos } = require("../controllers/relatoriosController");

const router = express.Router();

router.get("/relatorios/tecnicos", apenasAdmin, relatorioTecnicos);

module.exports = router;
