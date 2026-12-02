import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { after, test } from 'node:test';

const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'tem-vaga-ai-db-'));
const dbFile = path.join(tempDir, 'db.json');
process.env.DB_FILE = dbFile;
const { lerDb, salvarDb } = await import('../src/data/database.js');

after(async () => {
  await fs.rm(tempDir, { recursive: true, force: true });
  delete process.env.DB_FILE;
});

test('a new database starts with categories and no user data or ads', async () => {
  const dados = await lerDb();
  assert.ok(dados.categorias.length > 0);
  assert.deepEqual(dados.anuncios, []);
  assert.deepEqual(dados.usuarios, []);
  assert.deepEqual(dados.sessoes, []);
  assert.deepEqual(JSON.parse(await fs.readFile(dbFile, 'utf8')), dados);
});

test('reads never observe a partially written database', async () => {
  const db = {
    categorias: [{ id: 1, nome: 'Quarto' }],
    anuncios: [{ id: 1, descricao: 'x'.repeat(2 * 1024 * 1024) }],
    usuarios: [],
    sessoes: [],
  };
  await salvarDb(db);
  for (let i = 0; i < 10; i++) {
    const [, ...leituras] = await Promise.all([
      salvarDb(db),
      ...Array.from({ length: 15 }, () => lerDb()),
    ]);
    assert.ok(leituras.every((dados) => dados.anuncios[0]?.descricao.length === 2 * 1024 * 1024));
  }
});

test('an empty existing database reports an error without overwriting it', async () => {
  await fs.writeFile(dbFile, '');
  await assert.rejects(lerDb(), /arquivo de dados está vazio/);
  assert.equal(await fs.readFile(dbFile, 'utf8'), '');
});

test('invalid collections are rejected without overwriting existing data', async () => {
  for (const invalid of [{ usuarios: null }, { anuncios: {} }, []]) {
    const original = JSON.stringify(invalid);
    await fs.writeFile(dbFile, original);
    await assert.rejects(lerDb(), /arquivo de dados/);
    assert.equal(await fs.readFile(dbFile, 'utf8'), original);
  }
});

test('legacy databases without newer collections remain readable', async () => {
  await fs.writeFile(dbFile, JSON.stringify({ categorias: [], anuncios: [] }));
  const db = await lerDb();
  assert.deepEqual(db.usuarios, []);
  assert.deepEqual(db.sessoes, []);
});
