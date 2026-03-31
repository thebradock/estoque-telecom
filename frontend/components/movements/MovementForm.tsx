"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  getEstoqueProduto,
  getProdutos,
  getProdutosLiberados,
  registrarMovimentacao,
} from "@/services/api";
import { getUsuario } from "@/services/auth";
import { formatarQuantidade } from "@/utils/formatarQuantidade";

function getTodayValue() {
  return new Date().toISOString().split("T")[0];
}

export default function MovementForm({ initialProdutoId = "", initialTipo = "entrada" }) {
  const [produtos, setProdutos] = useState([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState(null);
  const [estoqueInfo, setEstoqueInfo] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const usuario = getUsuario();
  const isTecnico = usuario?.perfil === "tecnico";
  const [formData, setFormData] = useState({
    produto_id: initialProdutoId,
    tipo: initialTipo === "saida" ? "saida" : "entrada",
    quantidade: "",
    data: getTodayValue(),
  });

  const produtoSelecionado = produtos.find(
    (produto) => String(produto.id) === String(formData.produto_id)
  );
  const unidadeProduto = produtoSelecionado?.unidade || estoqueInfo?.unidade || "unidade";

  useEffect(() => {
    let isMounted = true;

    async function loadProdutos() {
      try {
        const produtosData = isTecnico ? await getProdutosLiberados() : await getProdutos();

        if (!isMounted) {
          return;
        }

        setProdutos(produtosData);
        setFormData((current) => ({
          ...current,
          produto_id: produtosData.some((produto) => String(produto.id) === current.produto_id)
            ? current.produto_id
            : produtosData[0]
              ? String(produtosData[0].id)
              : "",
        }));
      } catch (error) {
        if (!isMounted) {
          return;
        }

        setStatus({
          type: "error",
          message: error instanceof Error ? error.message : "Nao foi possivel carregar os produtos.",
        });
      } finally {
        if (isMounted) {
          setIsLoadingProducts(false);
        }
      }
    }

    loadProdutos();

    return () => {
      isMounted = false;
    };
  }, [isTecnico]);

  useEffect(() => {
    let isMounted = true;

    async function loadEstoqueInfo() {
      if (!formData.produto_id) {
        setEstoqueInfo(null);
        return;
      }

      try {
        const data = await getEstoqueProduto(formData.produto_id);

        if (!isMounted) {
          return;
        }

        setEstoqueInfo({
          ...data,
          critico: data.critico === true || (data.dias_restantes !== null && data.dias_restantes < 7),
        });
      } catch {
        if (isMounted) {
          setEstoqueInfo(null);
        }
      }
    }

    loadEstoqueInfo();

    return () => {
      isMounted = false;
    };
  }, [formData.produto_id]);

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
    setFieldErrors((current) => ({ ...current, [name]: "" }));
  }

  function validateForm() {
    const quantidade = Number(formData.quantidade);
    const nextErrors = {};

    if (!formData.produto_id) {
      nextErrors.produto_id = "Selecione um produto.";
    }

    if (formData.tipo !== "entrada" && formData.tipo !== "saida") {
      nextErrors.tipo = 'Tipo invalido. Use "entrada" ou "saida".';
    }

    if (!Number.isInteger(quantidade) || quantidade <= 0) {
      nextErrors.quantidade = "Quantidade deve ser um numero inteiro maior que zero.";
    }

    if (!formData.data) {
      nextErrors.data = "Informe a data da movimentacao.";
    }

    return nextErrors;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setStatus(null);
    setFieldErrors({});

    const validationErrors = validateForm();

    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);

    try {
      await registrarMovimentacao({
        produto_id: Number(formData.produto_id),
        tipo: formData.tipo,
        quantidade: Number(formData.quantidade),
        responsavel: usuario?.nome || "",
        data: new Date(formData.data).toISOString(),
      });

      setStatus({
        type: "success",
        message: "Movimentacao registrada com sucesso!",
      });

      setFormData((current) => ({
        ...current,
        tipo: initialTipo === "saida" ? "saida" : "entrada",
        quantidade: "",
        data: getTodayValue(),
      }));

      const estoqueAtualizado = await getEstoqueProduto(formData.produto_id);
      setEstoqueInfo({
        ...estoqueAtualizado,
        critico:
          estoqueAtualizado.critico === true ||
          (estoqueAtualizado.dias_restantes !== null && estoqueAtualizado.dias_restantes < 7),
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Nao foi possivel registrar a movimentacao.";

      setStatus({
        type: error instanceof Error && error.status === 400 ? "stock-error" : "error",
        message,
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="space-y-6">
      <header className="rounded-[28px] border border-[var(--border-strong)] bg-[var(--surface-panel)] p-6">
        <p className="text-sm uppercase tracking-[0.24em] text-[var(--text-muted)]">
          Movimentacoes
        </p>
        <Link
          href="/movimentacoes"
          className="mt-4 inline-flex text-sm font-semibold text-[var(--accent)] underline-offset-4 hover:underline"
        >
          Ver historico
        </Link>
        <h2 className="mt-3 font-serif text-3xl text-[var(--text-primary)]">
          Registrar movimentacao
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--text-secondary)]">
          Selecione o produto, informe o tipo e registre a operacao diretamente no backend.
        </p>
      </header>

      <div className="rounded-[28px] border border-[var(--border-strong)] bg-[var(--surface-panel)] p-6">
        {isLoadingProducts ? (
          <p className="text-sm text-[var(--text-secondary)]">Carregando produtos...</p>
        ) : isTecnico && produtos.length === 0 ? (
          <div
            className="space-y-4 rounded-2xl p-5"
            style={{ background: "var(--bg-primary)", border: "1px solid var(--border)" }}
          >
            <p className="text-sm leading-6 text-[var(--text-secondary)]">
              Voce nao possui itens liberados para retirada. Crie um pedido para solicitar
              materiais.
            </p>
            <Link
              href="/pedidos/novo"
              className="inline-flex rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90"
            >
              Criar pedido
            </Link>
          </div>
        ) : (
          <form className="space-y-5" onSubmit={handleSubmit}>
            <label className="block space-y-2 text-sm text-[var(--text-secondary)]">
              <span>Produto</span>
              <select
                name="produto_id"
                value={formData.produto_id}
                onChange={handleChange}
                required
                className="w-full rounded-2xl border border-[var(--border-strong)] px-4 py-3 text-[var(--text-primary)] outline-none transition focus:border-[var(--accent)]"
                style={{ background: "var(--bg-secondary)", color: "var(--text-primary)" }}
              >
                {produtos.map((produto) => (
                  <option key={produto.id} value={produto.id}>
                    {produto.nome} ({produto.codigo})
                  </option>
                ))}
              </select>
              {fieldErrors.produto_id ? (
                <p className="text-sm text-[#b42318]">{fieldErrors.produto_id}</p>
              ) : null}

              {estoqueInfo ? (
                <div
                  className="rounded-2xl px-4 py-3 text-sm"
                  style={{ background: "var(--bg-primary)", border: "1px solid var(--border)" }}
                >
                  <p className="text-[var(--text-primary)]">
                    Estoque atual: <strong>{formatarQuantidade(estoqueInfo.estoque_atual, unidadeProduto)}</strong>
                  </p>
                  {estoqueInfo.dias_restantes !== null ? (
                    <p className="mt-1 text-[var(--text-secondary)]">
                      Previsao: acaba em <strong>{estoqueInfo.dias_restantes}</strong> dias
                    </p>
                  ) : null}
                  {estoqueInfo.critico ? (
                    <p className="mt-2 font-semibold text-[#b42318]">
                      Produto em situacao critica
                    </p>
                  ) : null}
                </div>
              ) : null}
            </label>

            <fieldset className="space-y-3">
              <legend className="text-sm text-[var(--text-secondary)]">Tipo</legend>
              <div className="flex flex-wrap gap-3">
                {[
                  { value: "entrada", label: "Entrada" },
                  { value: "saida", label: "Saida" },
                ].map((option) => (
                  <label
                    key={option.value}
                    className={`flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-sm ${
                      formData.tipo === option.value
                        ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]"
                        : "border-[var(--border-strong)] text-[var(--text-secondary)]"
                    }`}
                  >
                    <input
                      type="radio"
                      name="tipo"
                      value={option.value}
                      checked={formData.tipo === option.value}
                      onChange={handleChange}
                    />
                    {option.label}
                  </label>
                ))}
              </div>
              <p className="text-sm text-[var(--text-secondary)]">
                Movimentacao sera registrada em seu nome:{" "}
                <strong className="text-[var(--text-primary)]">{usuario?.nome || "-"}</strong>
              </p>
              {fieldErrors.tipo ? <p className="text-sm text-[#b42318]">{fieldErrors.tipo}</p> : null}
            </fieldset>

            <div className="grid gap-5 md:grid-cols-2">
              <label className="space-y-2 text-sm text-[var(--text-secondary)]">
                <span>Quantidade ({unidadeProduto})</span>
                <input
                  name="quantidade"
                  type="number"
                  min="1"
                  step="1"
                  value={formData.quantidade}
                  onChange={handleChange}
                  required
                  className="w-full rounded-2xl border border-[var(--border-strong)] px-4 py-3 text-[var(--text-primary)] outline-none transition focus:border-[var(--accent)]"
                  style={{ background: "var(--bg-secondary)", color: "var(--text-primary)" }}
                />
                {fieldErrors.quantidade ? (
                  <p className="text-sm text-[#b42318]">{fieldErrors.quantidade}</p>
                ) : null}
              </label>

              <label className="space-y-2 text-sm text-[var(--text-secondary)]">
                <span>Data</span>
                <input
                  name="data"
                  type="date"
                  value={formData.data}
                  onChange={handleChange}
                  required
                  className="w-full rounded-2xl border border-[var(--border-strong)] px-4 py-3 text-[var(--text-primary)] outline-none transition focus:border-[var(--accent)]"
                  style={{ background: "var(--bg-secondary)", color: "var(--text-primary)" }}
                />
                {fieldErrors.data ? <p className="text-sm text-[#b42318]">{fieldErrors.data}</p> : null}
              </label>
            </div>

            {status ? (
              <div
                className={`rounded-2xl border px-4 py-3 text-sm ${
                  status.type === "success"
                    ? "border-[#9dc29a] bg-[#edf8eb] text-[#27543a]"
                    : "border-[#d9654e] bg-[#ffe4dd] text-[#84210f]"
                }`}
              >
                {status.message}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={isSubmitting || produtos.length === 0}
              className="rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? "Registrando..." : "Registrar movimentacao"}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
