const { calcularPrevisao } = require("./previsaoService");

async function gerarAlerta(produto) {
  const { estoque_atual, consumo_diario, dias_restantes } = await calcularPrevisao(produto.id);

  const abaixoDoMinimo = estoque_atual <= produto.estoque_minimo;
  const rupturaProxima = dias_restantes !== null && dias_restantes < 7;

  let motivo = "";

  if (abaixoDoMinimo && rupturaProxima) {
    motivo = "Estoque abaixo do minimo e acabara em menos de 7 dias";
  } else if (abaixoDoMinimo) {
    motivo = "Estoque abaixo do minimo";
  } else if (rupturaProxima) {
    motivo = "Acabara em menos de 7 dias";
  }

  return {
    produto_id: produto.id,
    nome: produto.nome,
    estoque_atual,
    estoque_minimo: produto.estoque_minimo,
    consumo_diario,
    dias_restantes,
    critico: abaixoDoMinimo || rupturaProxima,
    motivo,
  };
}

module.exports = {
  gerarAlerta,
};
