const { listarAlertasAtivos } = require("../services/alertasService");

async function listarAlertas(_request, response) {
  try {
    const alertas = await listarAlertasAtivos();

    return response.status(200).json(alertas);
  } catch (error) {
    console.error(error);

    return response.status(500).json({
      error: "Erro interno do servidor.",
    });
  }
}

module.exports = {
  listarAlertas,
};
