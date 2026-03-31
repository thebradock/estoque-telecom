"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { criarPedido, getProdutos } from "@/services/api";

function createEmptyItem(initialProdutoId = "") {
  return {
    produto_id: initialProdutoId,
    quantidade: "1",
  };
}

export default function NovoPedidoPageClient({ initialProdutoId = "" }: { initialProdutoId?: string }) {
  const router = useRouter();
  const [produtos, setProdutos] = useState([]);
  const [itens, setItens] = useState([createEmptyItem(initialProdutoId)]);
  const [observacao, setObservacao] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    async function loadProdutos() {
      setIsLoading(true);
      setError("");

      try {
        const data = await getProdutos();
        setProdutos(Array.isArray(data) ? data : []);
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : "Erro ao carregar produtos.");
      } finally {
        setIsLoading(false);
      }
    }

    loadProdutos();
  }, []);

  function handleItemChange(index: number, field: "produto_id" | "quantidade", value: string) {
    setItens((current) =>
      current.map((item, currentIndex) =>
        currentIndex === index
          ? {
              ...item,
              [field]: value,
            }
          : item
      )
    );
    setFieldErrors((current) => ({ ...current, [`item_${index}_${field}`]: "", itens: "" }));
  }

  function addItem() {
    setItens((current) => [...current, createEmptyItem()]);
  }

  function removeItem(index: number) {
    setItens((current) => (current.length > 1 ? current.filter((_, currentIndex) => currentIndex !== index) : current));
    setFieldErrors({});
  }

  function validateForm() {
    const nextErrors: Record<string, string> = {};
    const selectedProducts = new Set<string>();

    itens.forEach((item, index) => {
      if (!item.produto_id) {
        nextErrors[`item_${index}_produto_id`] = "Selecione um produto.";
      } else if (selectedProducts.has(item.produto_id)) {
        nextErrors[`item_${index}_produto_id`] = "Nao repita o mesmo produto no pedido.";
      } else {
        selectedProducts.add(item.produto_id);
      }

      const quantidade = Number(item.quantidade);

      if (!Number.isInteger(quantidade) || quantidade <= 0) {
        nextErrors[`item_${index}_quantidade`] = "Informe uma quantidade inteira maior que zero.";
      }
    });

    if (itens.length === 0) {
      nextErrors.itens = "Adicione ao menos um item ao pedido.";
    }

    return nextErrors;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setStatus("");
    setFieldErrors({});

    const validationErrors = validateForm();

    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);

    try {
      await criarPedido({
        itens: itens.map((item) => ({
          produto_id: Number(item.produto_id),
          quantidade: Number(item.quantidade),
        })),
        observacao: observacao.trim(),
      });

      setStatus("Pedido enviado! Aguarde aprovacao do administrador.");
      window.dispatchEvent(new Event("pedidos-updated"));

      setTimeout(() => {
        router.push("/pedidos");
      }, 2000);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Erro ao enviar pedido.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="space-y-6">
      <header className="rounded-[28px] border border-[var(--border-strong)] bg-[var(--surface-panel)] p-6">
        <p className="text-sm uppercase tracking-[0.24em] text-[var(--text-muted)]">Pedidos</p>
        <h2 className="mt-3 font-serif text-3xl text-[var(--text-primary)]">Novo pedido de materiais</h2>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--text-secondary)]">
          Selecione os materiais que voce precisara e envie a solicitacao para aprovacao.
        </p>
      </header>

      <form
        className="rounded-[28px] border border-[var(--border-strong)] bg-[var(--surface-panel)] p-6"
        onSubmit={handleSubmit}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-serif text-2xl text-[var(--text-primary)]">Itens do pedido</h3>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              Monte sua lista e evite duplicar materiais na mesma solicitacao.
            </p>
          </div>

          <button
            type="button"
            onClick={addItem}
            className="rounded-full border border-[var(--border-strong)] px-5 py-3 text-sm font-semibold text-[var(--text-primary)] transition hover:bg-[var(--surface-elevated)]"
          >
            Adicionar item
          </button>
        </div>

        {fieldErrors.itens ? (
          <p className="mt-4 text-sm text-[var(--danger)]">{fieldErrors.itens}</p>
        ) : null}

        <div className="mt-6 space-y-4">
          {itens.map((item, index) => (
            <div
              key={`pedido-item-${index}`}
              className="grid gap-4 rounded-[24px] border border-[var(--border-strong)] bg-[var(--surface-elevated)] p-4 md:grid-cols-[minmax(0,1fr)_180px_56px]"
            >
              <label className="space-y-2 text-sm text-[var(--text-secondary)]">
                <span>Produto</span>
                <select
                  value={item.produto_id}
                  onChange={(event) => handleItemChange(index, "produto_id", event.target.value)}
                  disabled={isLoading || isSubmitting}
                  className="w-full rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-secondary)] px-4 py-3 text-[var(--text-primary)] outline-none transition focus:border-[var(--accent)]"
                >
                  <option value="">Selecione um produto</option>
                  {produtos.map((produto) => (
                    <option key={produto.id} value={produto.id}>
                      {produto.nome} ({produto.codigo})
                    </option>
                  ))}
                </select>
                {fieldErrors[`item_${index}_produto_id`] ? (
                  <p className="text-sm text-[var(--danger)]">{fieldErrors[`item_${index}_produto_id`]}</p>
                ) : null}
              </label>

              <label className="space-y-2 text-sm text-[var(--text-secondary)]">
                <span>Quantidade</span>
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={item.quantidade}
                  onChange={(event) => handleItemChange(index, "quantidade", event.target.value)}
                  disabled={isSubmitting}
                  className="w-full rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-secondary)] px-4 py-3 text-[var(--text-primary)] outline-none transition focus:border-[var(--accent)]"
                />
                {fieldErrors[`item_${index}_quantidade`] ? (
                  <p className="text-sm text-[var(--danger)]">{fieldErrors[`item_${index}_quantidade`]}</p>
                ) : null}
              </label>

              <div className="flex items-end">
                <button
                  type="button"
                  onClick={() => removeItem(index)}
                  disabled={itens.length === 1 || isSubmitting}
                  className="h-[50px] w-full rounded-2xl border border-[var(--danger)] text-lg font-semibold text-[var(--danger)] transition hover:bg-[color:color-mix(in_srgb,var(--danger)_10%,transparent)] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  x
                </button>
              </div>
            </div>
          ))}
        </div>

        <label className="mt-6 block space-y-2 text-sm text-[var(--text-secondary)]">
          <span>Observacao</span>
          <textarea
            value={observacao}
            onChange={(event) => setObservacao(event.target.value)}
            rows={4}
            maxLength={500}
            disabled={isSubmitting}
            className="w-full rounded-[24px] border border-[var(--border-strong)] px-4 py-3 text-[var(--text-primary)] outline-none transition focus:border-[var(--accent)]"
            style={{ background: "var(--bg-secondary)", color: "var(--text-primary)" }}
            placeholder="Detalhes opcionais sobre local, urgencia ou contexto da solicitacao."
          />
        </label>

        {error ? (
          <div className="mt-5 rounded-2xl border border-[var(--danger)] bg-[color:color-mix(in_srgb,var(--danger)_12%,transparent)] px-4 py-3 text-sm text-[var(--danger)]">
            {error}
          </div>
        ) : null}

        {status ? (
          <div className="mt-5 rounded-2xl border border-[var(--success)] bg-[color:color-mix(in_srgb,var(--success)_12%,transparent)] px-4 py-3 text-sm text-[var(--success)]">
            {status}
          </div>
        ) : null}

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={isLoading || isSubmitting || produtos.length === 0}
            className="rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "Enviando..." : "Enviar pedido"}
          </button>
        </div>
      </form>
    </section>
  );
}
