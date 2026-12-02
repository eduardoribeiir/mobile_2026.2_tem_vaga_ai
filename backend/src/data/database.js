import fs from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbPath = process.env.DB_FILE
  ? path.resolve(process.env.DB_FILE)
  : path.join(__dirname, 'db.json');
const dbInicialPath = path.join(__dirname, 'db.example.json');
let fila = Promise.resolve();

function enfileirar(operacao) {
  const resultado = fila.then(operacao);
  fila = resultado.then(() => undefined, () => undefined);
  return resultado;
}

function normalizarDb(dados) {
  if (!dados || typeof dados !== 'object' || Array.isArray(dados)) {
    throw new Error('O arquivo de dados deve conter um objeto JSON.');
  }
  for (const chave of ['categorias', 'anuncios', 'usuarios', 'sessoes']) {
    if (dados[chave] !== undefined && !Array.isArray(dados[chave])) {
      throw new Error(`O campo ${chave} do arquivo de dados deve ser uma lista.`);
    }
  }
  return {
    ...dados,
    categorias: dados.categorias ?? [],
    anuncios: dados.anuncios ?? [],
    usuarios: dados.usuarios ?? [],
    sessoes: dados.sessoes ?? [],
  };
}

function lerDb() {
  return enfileirar(lerDbInterno);
}

async function lerDbInterno() {
  try {
    const conteudo = await fs.readFile(dbPath, 'utf-8');

    if (!conteudo.trim()) {
      throw new Error('O arquivo de dados está vazio; restaure-o a partir de um backup.');
    }

    return normalizarDb(JSON.parse(conteudo));
  } catch (erro) {
    if (erro.code === 'ENOENT') {
      const dadosIniciais = normalizarDb(JSON.parse(await fs.readFile(dbInicialPath, 'utf-8')));
      await salvarDbInterno(dadosIniciais);
      return dadosIniciais;
    }

    throw erro;
  }
}

function salvarDb(dados) {
  return enfileirar(() => salvarDbInterno(dados));
}

async function salvarDbInterno(dados) {
  const temporario = `${dbPath}.${randomUUID()}.tmp`;
  try {
    await fs.writeFile(temporario, JSON.stringify(dados, null, 2), { encoding: 'utf-8', flag: 'wx' });
    await fs.rename(temporario, dbPath);
  } catch (erro) {
    await fs.rm(temporario, { force: true });
    throw erro;
  }
}

export { lerDb, salvarDb };
