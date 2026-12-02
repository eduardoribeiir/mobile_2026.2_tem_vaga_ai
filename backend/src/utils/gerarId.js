function maiorId(db, colecao) {
  const sequencias = db.sequencias === undefined ? {} : db.sequencias;
  if (!sequencias || typeof sequencias !== 'object' || Array.isArray(sequencias)) {
    throw new Error('As sequências do arquivo de dados são inválidas.');
  }
  const ultimo = sequencias[colecao] === undefined ? 0 : sequencias[colecao];
  if (!Number.isSafeInteger(ultimo) || ultimo < 0) {
    throw new Error(`A sequência de ${colecao} é inválida.`);
  }
  return db[colecao].reduce((maximo, item) => {
    const id = Number(item.id);
    return Number.isSafeInteger(id) && id > maximo ? id : maximo;
  }, ultimo);
}

export function preservarSequencia(db, colecao) {
  const maior = maiorId(db, colecao);
  db.sequencias = { ...db.sequencias, [colecao]: maior };
}

export function gerarProximoId(db, colecao) {
  const proximo = maiorId(db, colecao) + 1;
  if (!Number.isSafeInteger(proximo)) throw new Error(`A sequência de ${colecao} está esgotada.`);
  db.sequencias = { ...db.sequencias, [colecao]: proximo };
  return proximo;
}
