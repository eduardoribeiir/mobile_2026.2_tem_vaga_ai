import { api, unwrapItem, unwrapList } from './api';
import { Anuncio, AnuncioInput, Status } from '../types';

const K = ['anuncios', 'data'];

export async function listAnuncios(categoriaId?: number): Promise<Anuncio[]> {
  const { data } = await api.get('/anuncios', { params: categoriaId ? { categoriaId } : undefined });
  return unwrapList<Anuncio>(data, K).map(normalize);
}

export async function listMyAnuncios(): Promise<Anuncio[]> {
  const { data } = await api.get('/anuncios/mine');
  return unwrapList<Anuncio>(data, K).map(normalize);
}

export async function getAnuncio(id: number): Promise<Anuncio> {
  const { data } = await api.get(`/anuncios/${id}`);
  return normalize(unwrapItem<Anuncio>(data, ['anuncio', 'data']));
}

export async function createAnuncio(body: AnuncioInput): Promise<Anuncio> {
  const { data } = await api.post('/anuncios', body);
  return normalize(unwrapItem<Anuncio>(data, ['anuncio', 'data']));
}

export async function updateAnuncio(id: number, body: AnuncioInput): Promise<Anuncio> {
  const { data } = await api.put(`/anuncios/${id}`, body);
  return normalize(unwrapItem<Anuncio>(data, ['anuncio', 'data']));
}

export async function updateStatus(id: number, status: Status): Promise<Anuncio> {
  const { data } = await api.patch(`/anuncios/${id}/status`, { status });
  return normalize(unwrapItem<Anuncio>(data, ['anuncio', 'data']));
}

export async function deleteAnuncio(id: number): Promise<void> {
  await api.delete(`/anuncios/${id}`);
}

const normalize = (a: Anuncio): Anuncio => {
  const preco = Number(a?.preco);
  const quartos = Number(a?.quartos);
  const banheiros = Number(a?.banheiros);
  const categoriaId = Number(a?.categoriaId);
  if (!a || typeof a !== 'object' || !Number.isInteger(a.id) || a.id <= 0 ||
      typeof a.titulo !== 'string' || typeof a.descricao !== 'string' ||
      typeof a.localizacao !== 'string' || !Number.isFinite(preco) || preco <= 0 ||
      !Number.isInteger(quartos) || quartos < 0 || !Number.isInteger(banheiros) || banheiros < 0 ||
      !Number.isInteger(categoriaId) || categoriaId <= 0 ||
      !['published', 'reserved', 'completed', 'cancelled'].includes(a.status) ||
      (a.fotos !== undefined && (!Array.isArray(a.fotos) || !a.fotos.every((foto) => typeof foto === 'string')))) {
    throw new Error('A API retornou um anúncio em formato inválido.');
  }
  return { ...a, preco, quartos, banheiros, categoriaId };
};
