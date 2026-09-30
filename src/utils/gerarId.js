export function gerarProximoId(lista = []) {
  if (!Array.isArray(lista) || lista.length === 0) {
    return 1;
  }

  const ids = lista
    .map((item) => Number(item.id))
    .filter((id) => Number.isInteger(id) && id > 0);

  if (ids.length === 0) {
    return 1;
  }

  return Math.max(...ids) + 1;
}
