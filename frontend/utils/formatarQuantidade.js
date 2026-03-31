export function formatarQuantidade(quantidade, unidade) {
  if (quantidade === null || quantidade === undefined || quantidade === "" || Number.isNaN(Number(quantidade))) {
    return "-";
  }

  const valor = Number(quantidade);

  if (unidade === "metro") {
    if (valor >= 1000) {
      const km = valor / 1000;
      const kmFormatado = km % 1 === 0 ? km : km.toFixed(1);
      return `${kmFormatado} km`;
    }

    return `${valor} m`;
  }

  if (unidade === "km") {
    if (valor < 1) {
      return `${(valor * 1000).toFixed(0)} m`;
    }

    const km = valor % 1 === 0 ? valor : valor.toFixed(1);
    return `${km} km`;
  }

  return `${valor} ${unidade || "un."}`;
}
