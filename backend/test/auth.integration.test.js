import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { after, test } from 'node:test';

const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'tem-vaga-ai-api-'));
const dbFile = path.join(tempDir, 'db.json');
process.env.DB_FILE = dbFile;

await fs.writeFile(
  dbFile,
  JSON.stringify({
    categorias: [{ id: 1, nome: 'Quarto' }],
    anuncios: [],
    usuarios: [],
    sessoes: [],
  }),
);

const app = (await import('../src/app.js')).default;
const server = app.listen(0, '127.0.0.1');
const baseUrl = await new Promise((resolve) => {
  server.once('listening', () => resolve(`http://127.0.0.1:${server.address().port}`));
});

async function request(route, { method = 'GET', token, body } = {}) {
  const response = await fetch(`${baseUrl}${route}`, {
    method,
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const content = await response.text();
  return { status: response.status, data: content ? JSON.parse(content) : null };
}

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
  await fs.rm(tempDir, { recursive: true, force: true });
  delete process.env.DB_FILE;
});

test('account, session, and owned-ad lifecycle', async () => {
  assert.deepEqual((await request('/anuncios')).data, []);
  assert.equal((await request('/auth/register', {
    method: 'POST',
    body: { nome: 'Pessoa Teste', email: 'teste@example.com', senha: 'SenhaTeste1' },
  })).status, 400);
  const registration = await request('/auth/register', {
    method: 'POST',
    body: { nome: 'Pessoa Teste', email: 'Teste@example.com', senha: 'SenhaTeste1', telefone: '(88) 99999-0000' },
  });
  assert.equal(registration.status, 201);
  assert.equal(registration.data.usuario.email, 'teste@example.com');
  assert.equal(typeof registration.data.token, 'string');
  assert.equal(registration.data.usuario.passwordHash, undefined);
  assert.equal(registration.data.usuario.telefone, '88999990000');
  const tokenA = registration.data.token;

  const storedDb = JSON.parse(await fs.readFile(dbFile, 'utf8'));
  assert.notEqual(storedDb.usuarios[0].passwordHash, 'SenhaTeste1');
  assert.notEqual(storedDb.sessoes[0].tokenHash, tokenA);

  assert.equal(
    (await request('/auth/register', {
      method: 'POST',
      body: { nome: 'Outra Pessoa', email: 'teste@example.com', senha: 'SenhaTeste1', telefone: '88999990000' },
    })).status,
    409,
  );
  assert.equal(
    (await request('/auth/login', {
      method: 'POST',
      body: { email: 'teste@example.com', senha: 'SenhaErrada1' },
    })).status,
    401,
  );
  assert.equal((await request('/auth/me', { token: tokenA })).status, 200);
  assert.equal((await request('/favoritos')).status, 401);
  assert.deepEqual((await request('/favoritos', { token: tokenA })).data, []);
  const updatedProfile = await request('/auth/me', {
    method: 'PATCH',
    token: tokenA,
    body: {
      id: registration.data.usuario.id,
      nome: 'Pessoa Atualizada',
      email: 'atualizado@example.com',
      telefone: '88999990000',
    },
  });
  assert.equal(updatedProfile.status, 200);
  assert.equal(updatedProfile.data.usuario.nome, 'Pessoa Atualizada');
  assert.equal(updatedProfile.data.usuario.telefone, '88999990000');
  assert.equal((await request('/auth/me', {
    method: 'PATCH',
    token: tokenA,
    body: { nome: 'Pessoa Atualizada', email: 'atualizado@example.com', telefone: '' },
  })).status, 400);
  assert.equal((await request('/anuncios', {
    method: 'POST',
    body: {
      titulo: 'Quarto de teste',
      descricao: 'Anúncio autorizado somente após login.',
      preco: 500,
      localizacao: 'Centro, Quixadá',
      quartos: 1,
      banheiros: 1,
      categoriaId: 1,
    },
  })).status, 401);

  const foto = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/aXcAAAAASUVORK5CYII=';
  const dadosAnuncio = {
    titulo: 'Quarto de teste',
    descricao: 'Anúncio autorizado somente após login.',
    preco: 500,
    localizacao: 'Centro, Quixadá',
    quartos: 1,
    banheiros: 1,
    categoriaId: 1,
  };
  const regras = ['Não fumar', 'Proibido festas', 'Outras regras'];
  for (const invalid of [{ preco: 'Infinity' }, { quartos: null }, { banheiros: '' }, { status: null }]) {
    assert.equal((await request('/anuncios', {
      method: 'POST', token: tokenA, body: { ...dadosAnuncio, ...invalid },
    })).status, 400);
  }
  for (const invalid of [
    { moradores: -1 }, { moradores: 1.5 }, { moradores: '' }, { moradores: true },
    { moradores: Number.MAX_SAFE_INTEGER + 1 },
    { comodidades: null }, { comodidades: ['Wi-Fi', 'Wi-Fi'] }, { comodidades: ['Opção inválida'] },
  ]) {
    assert.equal((await request('/anuncios', {
      method: 'POST', token: tokenA, body: { ...dadosAnuncio, ...invalid },
    })).status, 400);
  }
  assert.equal((await request('/anuncios', {
    method: 'POST', token: tokenA, body: { ...dadosAnuncio, regras: ['Regra desconhecida'] },
  })).status, 400);
  assert.equal((await request('/anuncios', {
    method: 'POST', token: tokenA, body: { ...dadosAnuncio, regras: ['Não fumar', 'Não fumar'] },
  })).status, 400);
  assert.equal((await request('/anuncios', {
    method: 'POST', token: tokenA, body: { ...dadosAnuncio, regras: 'Não fumar' },
  })).status, 400);
  assert.equal((await request('/anuncios', {
    method: 'POST', token: tokenA, body: { ...dadosAnuncio, outrasRegras: 'x'.repeat(1001) },
  })).status, 400);
  assert.equal((await request('/anuncios', {
    method: 'POST', token: tokenA, body: { ...dadosAnuncio, outrasRegras: null },
  })).status, 400);
  assert.equal((await request('/anuncios', {
    method: 'POST',
    token: tokenA,
    body: { ...dadosAnuncio, fotos: ['data:image/png;base64,aGVsbG8='] },
  })).status, 400);
  assert.equal((await request('/anuncios', {
    method: 'POST',
    token: tokenA,
    body: { ...dadosAnuncio, fotos: [foto, foto, foto, foto] },
  })).status, 400);
  assert.equal((await request('/anuncios', {
    method: 'POST',
    token: tokenA,
    body: { ...dadosAnuncio, fotos: [`data:image/png;base64,${'A'.repeat(1398108)}`] },
  })).status, 400);
  assert.equal((await request('/anuncios', {
    method: 'POST',
    token: tokenA,
    body: { ...dadosAnuncio, fotos: [`data:image/png;base64,${'A'.repeat(5 * 1024 * 1024)}`] },
  })).status, 413);
  const created = await request('/anuncios', {
    method: 'POST',
    token: tokenA,
    body: { ...dadosAnuncio, fotos: [foto], regras, outrasRegras: '  Limpar a cozinha.  ', comodidades: ['Mobiliado', 'Wi-Fi'], moradores: 3 },
  });
  assert.equal(created.status, 201);
  assert.equal(created.data.ownerId, undefined);
  const adId = created.data.id;
  assert.equal((await request(`/favoritos/${adId}`, { method: 'PUT' })).status, 401);
  assert.equal((await request(`/favoritos/${adId}`, { method: 'DELETE' })).status, 401);
  assert.equal((await request('/favoritos/invalid', { method: 'PUT', token: tokenA })).status, 400);
  assert.equal((await request('/favoritos/999999', { method: 'PUT', token: tokenA })).status, 404);
  const saves = await Promise.all(Array.from({ length: 4 }, () =>
    request(`/favoritos/${adId}`, { method: 'PUT', token: tokenA })));
  assert.ok(saves.every((response) => response.status === 200));
  assert.deepEqual((await request('/favoritos', { token: tokenA })).data.map((ad) => ad.id), [adId]);
  assert.equal((await request(`/favoritos/${adId}`, { method: 'DELETE', token: tokenA })).status, 204);
  assert.equal((await request(`/favoritos/${adId}`, { method: 'DELETE', token: tokenA })).status, 204);
  assert.deepEqual((await request('/favoritos', { token: tokenA })).data, []);
  assert.equal((await request(`/favoritos/${adId}`, { method: 'PUT', token: tokenA })).status, 200);
  const myAds = (await request('/anuncios/mine', { token: tokenA })).data;
  assert.equal(myAds.length, 1);
  assert.deepEqual(myAds[0].fotos, [foto]);
  const detail = await request(`/anuncios/${adId}`);
  assert.equal(detail.data.titulo, 'Quarto de teste');
  assert.deepEqual(detail.data.fotos, [foto]);
  assert.deepEqual(detail.data.regras, regras);
  assert.equal(detail.data.outrasRegras, 'Limpar a cozinha.');
  assert.deepEqual(detail.data.comodidades, ['Mobiliado', 'Wi-Fi']);
  assert.equal(detail.data.moradores, 3);
  const persistedAd = JSON.parse(await fs.readFile(dbFile, 'utf8')).anuncios.find((item) => item.id === adId);
  assert.deepEqual(persistedAd.regras, regras);
  assert.equal(persistedAd.outrasRegras, 'Limpar a cozinha.');
  assert.deepEqual(persistedAd.comodidades, ['Mobiliado', 'Wi-Fi']);
  assert.equal(persistedAd.moradores, 3);
  assert.equal(detail.data.telefone, '88999990000');
  assert.deepEqual((await request('/anuncios')).data[0].fotos, [foto]);

  const registrationB = await request('/auth/register', {
    method: 'POST',
    body: { nome: 'Segunda Pessoa', email: 'outra@example.com', senha: 'SenhaTeste2', telefone: '88988880000' },
  });
  const tokenB = registrationB.data.token;
  assert.deepEqual((await request('/favoritos', { token: tokenB })).data, []);
  assert.equal((await request(`/favoritos/${adId}`, { method: 'PUT', token: tokenB })).status, 200);
  assert.equal((await request('/anuncios/mine', { token: tokenB })).data.length, 0);
  assert.equal((await request(`/anuncios/${adId}`, {
    method: 'PUT',
    token: tokenB,
    body: {
      titulo: 'Tentativa indevida',
      descricao: 'Não deve alterar anúncio de outra conta.',
      preco: 500,
      localizacao: 'Centro, Quixadá',
      quartos: 1,
      banheiros: 1,
      categoriaId: 1,
    },
  })).status, 404);
  assert.equal((await request(`/anuncios/${adId}`, { method: 'DELETE', token: tokenB })).status, 404);

  const updatedAd = await request(`/anuncios/${adId}`, {
    method: 'PUT',
    token: tokenA,
    body: {
      titulo: 'Quarto atualizado',
      descricao: 'Anúncio atualizado pelo proprietário.',
      preco: 550,
      localizacao: 'Centro, Quixadá',
      quartos: 1,
      banheiros: 1,
      categoriaId: 1,
    },
  });
  assert.equal(updatedAd.status, 200);
  assert.equal(updatedAd.data.titulo, 'Quarto atualizado');
  assert.deepEqual(updatedAd.data.fotos, [foto]);
  assert.deepEqual(updatedAd.data.regras, regras);
  assert.equal(updatedAd.data.outrasRegras, 'Limpar a cozinha.');
  assert.deepEqual(updatedAd.data.comodidades, ['Mobiliado', 'Wi-Fi']);
  assert.equal(updatedAd.data.moradores, 3);
  const updatedAmenities = await request(`/anuncios/${adId}`, {
    method: 'PUT', token: tokenA,
    body: { ...dadosAnuncio, comodidades: ['Lavanderia', 'Garagem'], moradores: 0 },
  });
  assert.equal(updatedAmenities.status, 200);
  assert.deepEqual(updatedAmenities.data.comodidades, ['Lavanderia', 'Garagem']);
  assert.equal(updatedAmenities.data.moradores, 0);
  const clearedAmenities = await request(`/anuncios/${adId}`, {
    method: 'PUT', token: tokenA,
    body: { ...dadosAnuncio, comodidades: [], moradores: null },
  });
  assert.deepEqual(clearedAmenities.data.comodidades, []);
  assert.equal(clearedAmenities.data.moradores, null);
  const updatedPhone = await request('/auth/me', {
    method: 'PATCH',
    token: tokenA,
    body: { nome: 'Pessoa Atualizada', email: 'atualizado@example.com', telefone: '88977770000' },
  });
  assert.equal(updatedPhone.status, 200);
  assert.equal((await request(`/anuncios/${adId}`)).data.telefone, '88977770000');
  const removePhoto = await request(`/anuncios/${adId}`, {
    method: 'PUT',
    token: tokenA,
    body: { ...dadosAnuncio, fotos: [], regras: ['Não fumar'], outrasRegras: 'Respeitar horários.' },
  });
  assert.deepEqual(removePhoto.data.fotos, []);
  assert.deepEqual(removePhoto.data.regras, ['Não fumar']);
  assert.equal(removePhoto.data.outrasRegras, 'Respeitar horários.');
  const clearRules = await request(`/anuncios/${adId}`, {
    method: 'PUT',
    token: tokenA,
    body: { ...dadosAnuncio, regras: [], outrasRegras: '' },
  });
  assert.deepEqual(clearRules.data.regras, []);
  assert.equal(clearRules.data.outrasRegras, '');

  const changedStatus = await request(`/anuncios/${adId}/status`, {
    method: 'PATCH',
    token: tokenA,
    body: { status: 'reserved' },
  });
  assert.equal(changedStatus.status, 200);
  assert.equal(changedStatus.data.status, 'reserved');
  const preservedStatus = await request(`/anuncios/${adId}`, {
    method: 'PUT', token: tokenA, body: dadosAnuncio,
  });
  assert.equal(preservedStatus.status, 200);
  assert.equal(preservedStatus.data.status, 'reserved');

  assert.equal(
    (await request('/auth/password', {
      method: 'PATCH',
      token: tokenA,
      body: { senhaAtual: 'SenhaErrada1', novaSenha: 'SenhaNova2' },
    })).status,
    401,
  );
  assert.equal(
    (await request('/auth/password', {
      method: 'PATCH',
      token: tokenA,
      body: { senhaAtual: 'SenhaTeste1', novaSenha: 'SenhaNova2' },
    })).status,
    204,
  );
  assert.equal(
    (await request('/auth/login', {
      method: 'POST',
      body: { email: 'teste@example.com', senha: 'SenhaTeste1' },
    })).status,
    401,
  );

  const login = await request('/auth/login', {
    method: 'POST',
    body: { email: 'atualizado@example.com', senha: 'SenhaNova2' },
  });
  assert.equal(login.status, 200);
  assert.equal((await request('/auth/logout', { method: 'POST', token: login.data.token })).status, 204);
  assert.equal((await request('/auth/me', { token: login.data.token })).status, 401);
  assert.equal((await request('/anuncios', {
    method: 'POST', token: login.data.token, body: dadosAnuncio,
  })).status, 401);
  const legacyDb = JSON.parse(await fs.readFile(dbFile, 'utf8'));
  delete legacyDb.sequencias.anuncios;
  await fs.writeFile(dbFile, JSON.stringify(legacyDb));
  assert.equal((await request(`/anuncios/${adId}`, { method: 'DELETE', token: tokenA })).status, 204);
  assert.deepEqual((await request('/favoritos', { token: tokenA })).data, []);
  assert.deepEqual((await request('/favoritos', { token: tokenB })).data, []);
  const afterDelete = JSON.parse(await fs.readFile(dbFile, 'utf8'));
  assert.deepEqual(afterDelete.usuarios.find((u) => u.id === registration.data.usuario.id).favoritos, []);
  assert.deepEqual(afterDelete.usuarios.find((u) => u.id === registrationB.data.usuario.id).favoritos, []);
  assert.equal((await request('/anuncios/mine', { token: tokenA })).data.length, 0);
  assert.deepEqual((await request('/anuncios')).data, []);
  const nextAd = await request('/anuncios', { method: 'POST', token: tokenA, body: dadosAnuncio });
  assert.equal(nextAd.status, 201);
  assert.ok(nextAd.data.id > adId);
  assert.equal((await request(`/anuncios/${nextAd.data.id}`, { method: 'DELETE', token: tokenA })).status, 204);
});

test('legacy ads remain visible without inventing a phone or photos', async () => {
  const db = JSON.parse(await fs.readFile(dbFile, 'utf8'));
  db.anuncios.push({
    id: 1, titulo: 'Anúncio antigo', descricao: 'Sem telefone e fotos', preco: 500,
    localizacao: 'Centro', quartos: 1, banheiros: 1, categoriaId: 1, status: 'published',
  });
  await fs.writeFile(dbFile, JSON.stringify(db));
  const ads = (await request('/anuncios')).data;
  assert.equal(ads.length, 1);
  assert.deepEqual(ads[0].fotos, []);
  assert.deepEqual(ads[0].regras, []);
  assert.equal(ads[0].outrasRegras, '');
  assert.deepEqual(ads[0].comodidades, []);
  assert.equal(ads[0].moradores, null);
  assert.equal(ads[0].telefone, undefined);
});

test('concurrent ad registrations are all persisted', async () => {
  const account = await request('/auth/register', {
    method: 'POST',
    body: { nome: 'Pessoa Concorrente', email: 'concorrente@example.com', senha: 'SenhaTeste1', telefone: '88999990000' },
  });
  const token = account.data.token;
  const responses = await Promise.all(Array.from({ length: 8 }, (_, index) => request('/anuncios', {
    method: 'POST', token,
    body: {
      titulo: `Quarto ${index}`, descricao: 'Teste simultâneo', preco: 500,
      localizacao: 'Centro', quartos: 1, banheiros: 1, categoriaId: 1,
    },
  })));
  assert.ok(responses.every((response) => response.status === 201));
  assert.equal(new Set(responses.map((response) => response.data.id)).size, 8);
  assert.equal((await request('/anuncios/mine', { token })).data.length, 8);
});

test('malformed stored password hashes cannot authenticate', async () => {
  const account = await request('/auth/register', {
    method: 'POST',
    body: { nome: 'Pessoa Hash', email: 'hash@example.com', senha: 'SenhaTeste1', telefone: '88999990000' },
  });
  assert.equal(account.status, 201);
  const db = JSON.parse(await fs.readFile(dbFile, 'utf8'));
  db.usuarios.find((usuario) => usuario.id === account.data.usuario.id).passwordHash =
    `scrypt$${'a'.repeat(32)}$zz`;
  await fs.writeFile(dbFile, JSON.stringify(db));
  assert.equal((await request('/auth/login', {
    method: 'POST', body: { email: 'hash@example.com', senha: 'QualquerSenha1' },
  })).status, 401);
});
