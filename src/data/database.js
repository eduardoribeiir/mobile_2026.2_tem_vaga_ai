import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbPath = path.join(__dirname, 'db.json');

async function lerDb() {
  try {
    const conteudo = await fs.readFile(dbPath, 'utf-8');

    if (!conteudo.trim()) {
      const dadosIniciais = { categorias: [], anuncios: [] };
      await salvarDb(dadosIniciais);
      return dadosIniciais;
    }

    return JSON.parse(conteudo);
  } catch (erro) {
    if (erro.code === 'ENOENT') {
      const dadosIniciais = { categorias: [], anuncios: [] };
      await salvarDb(dadosIniciais);
      return dadosIniciais;
    }

    throw erro;
  }
}

async function salvarDb(dados) {
  await fs.writeFile(dbPath, JSON.stringify(dados, null, 2), 'utf-8');
}

export { lerDb, salvarDb };
