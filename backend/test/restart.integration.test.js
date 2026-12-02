import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

const backendDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('favorites, photos, rules, amenities, residents and IDs survive backend restarts', async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'tem-vaga-ai-restart-'));
  const dbFile = path.join(dir, 'db.json');
  let server;
  let baseUrl;
  let port = 0;

  async function start() {
    server = spawn(process.execPath, [
      '--input-type=module', '-e',
      "import app from './src/app.js'; const s = app.listen(Number(process.env.TEST_PORT), '127.0.0.1', () => console.log(s.address().port));",
    ], {
      cwd: backendDir,
      env: { ...process.env, DB_FILE: dbFile, TEST_PORT: String(port) },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    const [chunk] = await Promise.race([
      once(server.stdout, 'data'),
      once(server, 'exit').then(() => { throw new Error('O backend encerrou antes de iniciar.'); }),
    ]);
    port = Number(String(chunk).trim());
    assert.ok(Number.isInteger(port) && port > 0);
    baseUrl = `http://127.0.0.1:${port}`;
  }

  async function stop() {
    if (!server || server.exitCode !== null || server.signalCode !== null) return;
    const exited = once(server, 'exit');
    server.kill();
    await exited;
  }

  async function request(route, method = 'GET', token, body) {
    const response = await fetch(`${baseUrl}${route}`, {
      method,
      headers: {
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    const text = await response.text();
    return { status: response.status, data: text ? JSON.parse(text) : null };
  }

  try {
    await start();
    const account = await request('/auth/register', 'POST', undefined, {
      nome: 'Pessoa Teste', email: 'restart@example.com', senha: 'SenhaTeste1', telefone: '88999990000',
    });
    assert.equal(account.status, 201);
    const token = account.data.token;
    const foto = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/aXcAAAAASUVORK5CYII=';
    const body = {
      titulo: 'Quarto', descricao: 'Descrição', preco: 500, localizacao: 'Centro',
      quartos: 1, banheiros: 1, categoriaId: 1,
      fotos: [foto], regras: ['Não fumar', 'Proibido festas'], outrasRegras: 'Cuidar da cozinha.',
      comodidades: ['Wi-Fi', 'Garagem'], moradores: 2,
    };
    const created = await request('/anuncios', 'POST', token, body);
    assert.equal(created.status, 201);
    assert.deepEqual((await request('/favoritos', 'GET', token)).data, []);
    assert.equal((await request(`/favoritos/${created.data.id}`, 'PUT', token)).status, 200);
    await stop();
    await assert.rejects(request('/favoritos', 'GET', token));
    await start();
    const saved = await request('/favoritos', 'GET', token);
    assert.equal(saved.status, 200);
    assert.deepEqual(saved.data.map((ad) => ad.id), [created.data.id]);
    const myAds = await request('/anuncios/mine', 'GET', token);
    assert.equal(myAds.status, 200);
    assert.deepEqual(myAds.data[0].fotos, [foto]);
    assert.deepEqual(myAds.data[0].regras, body.regras);
    assert.equal(myAds.data[0].outrasRegras, body.outrasRegras);
    assert.deepEqual(myAds.data[0].comodidades, body.comodidades);
    assert.equal(myAds.data[0].moradores, body.moradores);
    const detail = await request(`/anuncios/${created.data.id}`);
    assert.deepEqual(detail.data.fotos, [foto]);
    assert.deepEqual(detail.data.regras, body.regras);
    assert.deepEqual(detail.data.comodidades, body.comodidades);
    assert.equal(detail.data.moradores, body.moradores);
    const { fotos, regras, outrasRegras, comodidades, moradores, ...edit } = body;
    const updated = await request(`/anuncios/${created.data.id}`, 'PUT', token, { ...edit, titulo: 'Quarto atualizado' });
    assert.equal(updated.status, 200);
    assert.deepEqual(updated.data.fotos, [foto]);
    assert.deepEqual(updated.data.regras, regras);
    assert.equal(updated.data.outrasRegras, outrasRegras);
    assert.deepEqual(updated.data.comodidades, comodidades);
    assert.equal(updated.data.moradores, moradores);
    assert.equal((await request(`/anuncios/${created.data.id}`, 'DELETE', token)).status, 204);
    await stop();
    await start();
    const next = await request('/anuncios', 'POST', token, body);
    assert.equal(next.status, 201);
    assert.ok(next.data.id > created.data.id);
  } finally {
    await stop();
    await fs.rm(dir, { recursive: true, force: true });
  }
});
