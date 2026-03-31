"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { criarProduto, getProdutoPorId, atualizarProduto } from "@/services/api";

const initialState = {
  nome: "",
  codigo: "",
  categoria: "Equipamento",
  unidade: "unidade",
  estoque_minimo: "",
};

const categoryOptions = ["Equipamento", "Cabo", "Conector", "Fonte", "Outro"];
const unidadeOptions = ["unidade", "metro", "km", "bobina", "rolo", "caixa"];

export default function ProductForm({ productId }: { productId?: string }) {
  const router = useRouter();
  const isEditing = Boolean(productId);

  const [formData, setFormData] = useState(initialState);
  const [status, setStatus] = useState<{ type: "success" | "error"; message: string } | null>(
    null
  );
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(isEditing);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!productId) {
      setFormData(initialState);
      setIsLoading(false);
      return;
    }

    let isMounted = true;

    async function loadProduct() {
      setIsLoading(true);
      setStatus(null);
      setFieldErrors({});

      try {
        const produto = await getProdutoPorId(productId);

        if (!isMounted) {
          return;
        }

        setFormData({
          nome: produto.nome ?? "",
          codigo: produto.codigo ?? "",
          categoria: produto.categoria ?? "",
          unidade:
            produto.unidade === "metro" && Number(produto.estoque_minimo ?? 0) >= 1000
              ? "km"
              : produto.unidade ?? "unidade",
          estoque_minimo:
            produto.unidade === "metro" && Number(produto.estoque_minimo ?? 0) >= 1000
              ? String(Number(produto.estoque_minimo ?? 0) / 1000)
              : String(produto.estoque_minimo ?? ""),
        });
      } catch (error) {
        if (!isMounted) {
          return;
        }

        setStatus({
          type: "error",
          message: error instanceof Error ? error.message : "Nao foi possivel carregar o produto.",
        });
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadProduct();

    return () => {
      isMounted = false;
    };
  }, [productId]);

  function handleChange(
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
    setFieldErrors((current) => ({ ...current, [name]: "" }));
  }

  function validateForm() {
    const nome = formData.nome.trim();
    const codigo = formData.codigo.trim();
    const categoria = formData.categoria.trim();
    const unidade = formData.unidade.trim();
    const estoqueMinimo = Number(formData.estoque_minimo);
    const nextErrors: Record<string, string> = {};

    if (nome.length < 2) {
      nextErrors.nome = "Nome deve ter pelo menos 2 caracteres.";
    }

    if (codigo.length < 2) {
      nextErrors.codigo = "Codigo SKU deve ter pelo menos 2 caracteres.";
    }

    if (/\s/.test(codigo)) {
      nextErrors.codigo = "Codigo SKU nao pode conter espacos.";
    }

    if (!categoryOptions.includes(categoria)) {
      nextErrors.categoria = "Selecione uma categoria valida.";
    }

    if (!unidadeOptions.includes(unidade)) {
      nextErrors.unidade = "Selecione uma unidade valida.";
    }

    if (formData.unidade === "km") {
      if (!Number.isFinite(estoqueMinimo) || estoqueMinimo < 0) {
        nextErrors.estoque_minimo = "Estoque minimo em km deve ser um numero maior ou igual a zero.";
      }
    } else if (!Number.isInteger(estoqueMinimo) || estoqueMinimo < 0) {
      nextErrors.estoque_minimo =
        "Estoque minimo deve ser um numero inteiro maior ou igual a zero.";
    }

    return nextErrors;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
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
      const estoqueMinimoNormalizado =
        formData.unidade === "km"
          ? Math.round(Number(formData.estoque_minimo) * 1000)
          : Number(formData.estoque_minimo);

      const payload = {
        nome: formData.nome.trim(),
        codigo: formData.codigo.trim(),
        categoria: formData.categoria.trim(),
        unidade: formData.unidade.trim() === "km" ? "metro" : formData.unidade.trim(),
        estoque_minimo: estoqueMinimoNormalizado,
      };

      if (productId) {
        await atualizarProduto(productId, payload);
        setStatus({
          type: "success",
          message: "Produto atualizado com sucesso!",
        });
      } else {
        await criarProduto(payload);
        setStatus({
          type: "success",
          message: "Produto cadastrado com sucesso!",
        });
      }

      window.setTimeout(() => {
        router.push("/produtos");
        router.refresh();
      }, 1500);
    } catch (error) {
      setStatus({
        type: "error",
        message: error instanceof Error ? error.message : "Nao foi possivel salvar o produto.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="space-y-6">
      <header className="rounded-[28px] border border-[var(--border-strong)] bg-[var(--surface-panel)] p-6">
        <p className="text-sm uppercase tracking-[0.24em] text-[var(--text-muted)]">
          {isEditing ? "Edicao" : "Cadastro"}
        </p>
        <Link
          href="/produtos"
          className="mt-4 inline-flex text-sm font-semibold text-[var(--accent)] underline-offset-4 hover:underline"
        >
          Voltar para produtos
        </Link>
        <h2 className="mt-3 font-serif text-3xl text-[var(--text-primary)]">
          {isEditing ? "Editar produto" : "Novo produto"}
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--text-secondary)]">
          {isEditing
            ? "Atualize os dados do produto selecionado e salve as alteracoes."
            : "Preencha os campos abaixo para cadastrar um novo item no estoque."}
        </p>
      </header>

      <div className="rounded-[28px] border border-[var(--border-strong)] bg-[var(--surface-panel)] p-6">
        {isLoading ? (
          <p className="text-sm text-[var(--text-secondary)]">Carregando produto...</p>
        ) : (
          <form className="space-y-5" onSubmit={handleSubmit}>
            <div className="grid gap-5 md:grid-cols-2">
              <label className="space-y-2 text-sm text-[var(--text-secondary)]">
                <span>Nome</span>
                <input
                  name="nome"
                  value={formData.nome}
                  onChange={handleChange}
                  required
                  className="w-full rounded-2xl border border-[var(--border-strong)] px-4 py-3 text-[var(--text-primary)] outline-none transition focus:border-[var(--accent)]"
                  style={{ background: "var(--bg-secondary)", color: "var(--text-primary)" }}
                />
                {fieldErrors.nome ? (
                  <p className="text-sm text-[#b42318]">{fieldErrors.nome}</p>
                ) : null}
              </label>

              <label className="space-y-2 text-sm text-[var(--text-secondary)]">
                <span>Codigo (SKU)</span>
                <input
                  name="codigo"
                  value={formData.codigo}
                  onChange={handleChange}
                  required
                  className="w-full rounded-2xl border border-[var(--border-strong)] px-4 py-3 text-[var(--text-primary)] outline-none transition focus:border-[var(--accent)]"
                  style={{ background: "var(--bg-secondary)", color: "var(--text-primary)" }}
                />
                {fieldErrors.codigo ? (
                  <p className="text-sm text-[#b42318]">{fieldErrors.codigo}</p>
                ) : null}
              </label>

              <label className="space-y-2 text-sm text-[var(--text-secondary)]">
                <span>Categoria</span>
                <select
                  name="categoria"
                  value={formData.categoria}
                  onChange={handleChange}
                  required
                  className="w-full rounded-2xl border border-[var(--border-strong)] px-4 py-3 text-[var(--text-primary)] outline-none transition focus:border-[var(--accent)]"
                  style={{ background: "var(--bg-secondary)", color: "var(--text-primary)" }}
                >
                  {categoryOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
                {fieldErrors.categoria ? (
                  <p className="text-sm text-[#b42318]">{fieldErrors.categoria}</p>
                ) : null}
              </label>

              <label className="space-y-2 text-sm text-[var(--text-secondary)]">
                <span>Unidade de medida</span>
                <select
                  name="unidade"
                  value={formData.unidade}
                  onChange={handleChange}
                  required
                  className="w-full rounded-2xl border border-[var(--border-strong)] px-4 py-3 text-[var(--text-primary)] outline-none transition focus:border-[var(--accent)]"
                  style={{ background: "var(--bg-secondary)", color: "var(--text-primary)" }}
                >
                  {unidadeOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
                {fieldErrors.unidade ? (
                  <p className="text-sm text-[#b42318]">{fieldErrors.unidade}</p>
                ) : null}
              </label>

              <label className="space-y-2 text-sm text-[var(--text-secondary)]">
                <span>Estoque minimo</span>
                <input
                  name="estoque_minimo"
                  type="number"
                  min="0"
                  step={formData.unidade === "km" ? "0.1" : "1"}
                  value={formData.estoque_minimo}
                  onChange={handleChange}
                  required
                  className="w-full rounded-2xl border border-[var(--border-strong)] px-4 py-3 text-[var(--text-primary)] outline-none transition focus:border-[var(--accent)]"
                  style={{ background: "var(--bg-secondary)", color: "var(--text-primary)" }}
                />
                {formData.unidade === "metro" ? (
                  <p className="text-xs text-[var(--text-secondary)]">
                    Digite em metros. Acima de 1000m sera exibido em km automaticamente.
                  </p>
                ) : null}
                {formData.unidade === "km" ? (
                  <p className="text-xs text-[var(--text-secondary)]">
                    Digite em km. Ex: 1 para 1km, 0.5 para 500m.
                  </p>
                ) : null}
                {fieldErrors.estoque_minimo ? (
                  <p className="text-sm text-[#b42318]">{fieldErrors.estoque_minimo}</p>
                ) : null}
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

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={isSubmitting}
                className="rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? "Salvando..." : isEditing ? "Salvar alteracoes" : "Cadastrar produto"}
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
