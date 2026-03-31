const client = require("../openai");
const { calcularPrevisao } = require("./previsaoService");
const cacheService = require("./cacheService");

const SIMULAR_ERRO_IA = process.env.SIMULAR_ERRO_IA === "true";

function buildFallback(produto, previsao, sugestao) {
  return {
    produto_id: produto.id,
    nome: produto.nome,
    codigo: produto.codigo,
    unidade: produto.unidade,
    estoque_atual: previsao.estoque_atual,
    consumo_diario: previsao.consumo_diario,
    dias_restantes: previsao.dias_restantes,
    quantidade_sugerida: null,
    justificativa: null,
    sugestao,
    gerado_por_ia: false,
    erro: true,
  };
}

function parseJsonResponse(texto) {
  const normalized = texto
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/, "");

  try {
    return JSON.parse(normalized);
  } catch {
    const singleQuotedJson = normalized
      .replace(/([{,]\s*)'([^']+)'(\s*:)/g, '$1"$2"$3')
      .replace(/:\s*'([^']*)'/g, ': "$1"');

    return JSON.parse(singleQuotedJson);
  }
}

async function gerarSugestao(produto) {
  const chave = `sugestao_${produto.id}`;
  const cached = cacheService.get(chave);

  if (cached) {
    return cached;
  }

  const previsao = await calcularPrevisao(produto.id);

  if (previsao.consumo_diario === 0) {
    return {
      produto_id: produto.id,
      nome: produto.nome,
      codigo: produto.codigo,
      unidade: produto.unidade,
      sugestao: "Sem historico de consumo suficiente para gerar sugestao.",
      quantidade_sugerida: null,
      gerado_por_ia: false,
    };
  }

  const prompt = `Você é um assistente especialista em gestão de estoque para
empresas de telecomunicações. Analise os dados abaixo e sugira
a quantidade ideal de reposição para 30 dias, considerando uma
margem de segurança de 20%.

Produto: ${produto.nome} (SKU: ${produto.codigo})
Categoria: ${produto.categoria}
Estoque atual: ${previsao.estoque_atual} unidades
Estoque mínimo: ${produto.estoque_minimo} unidades
Consumo médio diário: ${previsao.consumo_diario} unidades/dia
Dias restantes de estoque: ${previsao.dias_restantes} dias

Responda APENAS em JSON válido, sem texto adicional, neste formato:
{
  'quantidade_sugerida': número inteiro,
  'justificativa': 'texto curto explicando a sugestão em português'
}`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);

  try {
    if (SIMULAR_ERRO_IA) {
      throw new Error("Simulacao de indisponibilidade da IA.");
    }

    const completion = await client.chat.completions.create(
      {
        model: "gpt-4o-mini",
        max_tokens: 200,
        temperature: 0.3,
        messages: [
          {
            role: "user",
            content: prompt,
          },
        ],
      },
      {
        signal: controller.signal,
      }
    );

    const texto = completion.choices?.[0]?.message?.content;

    if (typeof texto !== "string" || !texto.trim()) {
      throw new Error("Resposta vazia da OpenAI.");
    }

    try {
      const parsed = parseJsonResponse(texto);
      const quantidadeSugerida = Number(parsed.quantidade_sugerida);

      if (!Number.isFinite(quantidadeSugerida)) {
        throw new Error("Quantidade sugerida ausente na resposta da IA.");
      }

      const resultado = {
        produto_id: produto.id,
        nome: produto.nome,
        codigo: produto.codigo,
        unidade: produto.unidade,
        estoque_atual: previsao.estoque_atual,
        consumo_diario: previsao.consumo_diario,
        dias_restantes: previsao.dias_restantes,
        quantidade_sugerida: Math.round(quantidadeSugerida),
        justificativa: String(parsed.justificativa || ""),
        gerado_por_ia: true,
      };

      cacheService.set(chave, resultado);

      return resultado;
    } catch (parseError) {
      const match = texto.match(/\d+/);
      const quantidadeExtraida = match ? parseInt(match[0], 10) : null;

      if (quantidadeExtraida !== null) {
        const resultado = {
          produto_id: produto.id,
          nome: produto.nome,
          codigo: produto.codigo,
          unidade: produto.unidade,
          estoque_atual: previsao.estoque_atual,
          consumo_diario: previsao.consumo_diario,
          dias_restantes: previsao.dias_restantes,
          quantidade_sugerida: quantidadeExtraida,
          justificativa: "Quantidade extraida de uma resposta textual da IA.",
          gerado_por_ia: true,
        };

        cacheService.set(chave, resultado);

        return resultado;
      }

      console.error(`[IA] Erro ao gerar sugestão para ${produto.nome}:`, parseError.message);
      return buildFallback(produto, previsao, "Resposta da IA em formato inválido.");
    }
  } catch (erro) {
    clearTimeout(timeout);
    console.error(`[IA] Erro ao gerar sugestão para ${produto.nome}:`, erro.message);

    if (erro.name === "AbortError") {
      return buildFallback(produto, previsao, "Tempo limite excedido ao consultar a IA.");
    }

    if (erro.status === 401) {
      return buildFallback(produto, previsao, "Chave da API OpenAI inválida ou não configurada.");
    }

    if (erro.status === 429) {
      return buildFallback(
        produto,
        previsao,
        "Limite de requisições da OpenAI atingido. Tente mais tarde."
      );
    }

    if (SIMULAR_ERRO_IA) {
      return buildFallback(produto, previsao, "Serviço de IA temporariamente indisponível.");
    }

    if (erro.code === "ETIMEDOUT" || erro.code === "ECONNRESET" || erro.code === "ENOTFOUND") {
      return buildFallback(produto, previsao, "Serviço de IA temporariamente indisponível.");
    }

    return buildFallback(produto, previsao, "Serviço de IA temporariamente indisponível.");
  } finally {
    clearTimeout(timeout);
  }
}

async function gerarTodasSugestoes(produtos) {
  return Promise.all(produtos.map((produto) => gerarSugestao(produto)));
}

function invalidarCache(produto_id) {
  cacheService.delete(`sugestao_${produto_id}`);
}

module.exports = {
  gerarSugestao,
  gerarTodasSugestoes,
  invalidarCache,
};
