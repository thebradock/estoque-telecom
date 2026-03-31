import { getToken, logout } from "@/services/auth";

const API_BASE_URL =
  (typeof window === "undefined" ? process.env.INTERNAL_API_URL : undefined) ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:3001";

async function request(path, options = {}) {
  const token = typeof window !== "undefined" ? getToken() : null;
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
    cache: "no-store",
  });

  if (response.status === 401) {
    if (typeof window !== "undefined") {
      logout("/login?sessao=expirada");
    }

    const error = new Error("Sessao expirada.");
    error.status = 401;
    throw error;
  }

  if (!response.ok) {
    let message = "Erro ao comunicar com a API.";

    try {
      const errorData = await response.json();
      message = errorData.erro || errorData.error || message;
    } catch {
      message = response.statusText || message;
    }

    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export function getProdutos() {
  return request("/api/produtos");
}

export function getProdutosLiberados() {
  return request("/api/produtos/liberados");
}

export function getProdutoPorId(id) {
  return request(`/api/produtos/${id}`);
}

export function criarProduto(dados) {
  return request("/api/produtos", {
    method: "POST",
    body: JSON.stringify(dados),
  });
}

export function atualizarProduto(id, dados) {
  return request(`/api/produtos/${id}`, {
    method: "PUT",
    body: JSON.stringify(dados),
  });
}

export function deletarProduto(id) {
  return request(`/api/produtos/${id}`, {
    method: "DELETE",
  });
}

export function getEstoqueProduto(id) {
  return request(`/api/produtos/${id}/estoque`);
}

export function getMovimentacoes(produto_id) {
  const query = produto_id ? `?produto_id=${produto_id}` : "";
  return request(`/api/movimentacoes${query}`);
}

export function getMovimentacoesMinhas() {
  return request("/api/movimentacoes/minhas");
}

export function registrarMovimentacao(dados) {
  return request("/api/movimentacoes", {
    method: "POST",
    body: JSON.stringify(dados),
  });
}

export function getAlertas() {
  return request("/api/alertas");
}

export function getDashboard() {
  return request("/api/dashboard");
}

export function getSugestoes() {
  return request("/api/sugestoes");
}

export function getUsuarios() {
  return request("/api/usuarios");
}

export function criarUsuario(dados) {
  return request("/api/usuarios", {
    method: "POST",
    body: JSON.stringify(dados),
  });
}

export function atualizarUsuario(id, dados) {
  return request(`/api/usuarios/${id}`, {
    method: "PUT",
    body: JSON.stringify(dados),
  });
}

export function toggleAtivoUsuario(id) {
  return request(`/api/usuarios/${id}/ativo`, {
    method: "PATCH",
  });
}

export function getRelatorioTecnicos(filtros = {}) {
  const params = new URLSearchParams();

  Object.entries(filtros).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      params.set(key, String(value));
    }
  });

  const query = params.toString();
  return request(`/api/relatorios/tecnicos${query ? `?${query}` : ""}`);
}

// Aliases para manter compatibilidade com o código já existente.
export function getPedidos(status) {
  const query = status ? `?status=${encodeURIComponent(status)}` : "";
  return request(`/api/pedidos${query}`);
}

export function getPedidoPorId(id) {
  return request(`/api/pedidos/${id}`);
}

export function criarPedido(dados) {
  return request("/api/pedidos", {
    method: "POST",
    body: JSON.stringify(dados),
  });
}

export function retirarPedido(id) {
  return request(`/api/pedidos/${id}/retirar`, {
    method: "PATCH",
  });
}

export function aprovarPedido(id) {
  return request(`/api/pedidos/${id}/aprovar`, {
    method: "PATCH",
  });
}

export function recusarPedido(id, motivo) {
  return request(`/api/pedidos/${id}/recusar`, {
    method: "PATCH",
    body: JSON.stringify({
      motivo,
    }),
  });
}

export const getProduto = getProdutoPorId;
export const createProduto = criarProduto;
export const updateProduto = atualizarProduto;
export const deleteProduto = deletarProduto;
export const createMovimentacao = registrarMovimentacao;
