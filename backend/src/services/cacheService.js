const cache = new Map();
const TTL = 30 * 60 * 1000;

function set(chave, valor) {
  cache.set(chave, {
    valor,
    expira_em: Date.now() + TTL,
  });
}

function get(chave) {
  const entrada = cache.get(chave);

  if (!entrada) {
    return null;
  }

  if (Date.now() > entrada.expira_em) {
    cache.delete(chave);
    return null;
  }

  return entrada.valor;
}

function del(chave) {
  cache.delete(chave);
}

function clear() {
  cache.clear();
}

function info() {
  return {
    total_entradas: cache.size,
    chaves: Array.from(cache.keys()),
  };
}

module.exports = {
  set,
  get,
  delete: del,
  clear,
  info,
};
