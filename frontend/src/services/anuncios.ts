import { api, unwrapItem, unwrapList } from './api';
import { Anuncio, AnuncioInput, Status } from '../types';
import { verifyDetails } from '../utils/adCompatibility';

const K = ['anuncios', 'data'];

export async function listAnuncios(categoriaId?: number): Promise<Anuncio[]> {
  const { data } = await api.get('/anuncios', { params: categoriaId ? { categoriaId } : undefined });
  return unwrapList<Anuncio>(data, K).map(normalize);
}

export async function listMyAnuncios(): Promise<Anuncio[]> {
  const { data } = await api.get('/anuncios/mine');
  return unwrapList<Anuncio>(data, K).map(normalize);
}

export async function listFavoritos(token: string): Promise<Anuncio[]> {
  const { data } = await api.get('/favoritos', { headers: { Authorization: `Bearer ${token}` } });
  return unwrapList<Anuncio>(data, ['favoritos', 'data']).map(normalize);
}

export async function saveFavorito(id: number, token: string): Promise<Anuncio> {
  const { data } = await api.put(`/favoritos/${id}`, undefined, { headers: { Authorization: `Bearer ${token}` } });
  return normalize(unwrapItem<Anuncio>(data, ['anuncio', 'data']));
}

export async function deleteFavorito(id: number, token: string): Promise<void> {
  await api.delete(`/favoritos/${id}`, { headers: { Authorization: `Bearer ${token}` } });
}

export async function getAnuncio(id: number): Promise<Anuncio> {
  const { data } = await api.get(`/anuncios/${id}`);
  return normalize(unwrapItem<Anuncio>(data, ['anuncio', 'data']));
}

export async function createAnuncio(body: AnuncioInput): Promise<Anuncio> {
  const { data } = await api.post('/anuncios', body);
  return verifyDetails(normalize(unwrapItem<Anuncio>(data, ['anuncio', 'data'])), body);
}

export async function updateAnuncio(id: number, body: AnuncioInput): Promise<Anuncio> {
  const { data } = await api.put(`/anuncios/${id}`, body);
  return verifyDetails(normalize(unwrapItem<Anuncio>(data, ['anuncio', 'data'])), body);
}

export async function updateStatus(id: number, status: Status): Promise<Anuncio> {
  const { data } = await api.patch(`/anuncios/${id}/status`, { status });
  return normalize(unwrapItem<Anuncio>(data, ['anuncio', 'data']));
}

export async function deleteAnuncio(id: number): Promise<void> {
  await api.delete(`/anuncios/${id}`);
}

const parseNumber = (value: unknown): number =>
  typeof value === 'number' || (typeof value === 'string' && value.trim() !== '') ? Number(value) : NaN;

const normalize = (a: Anuncio): Anuncio => {
  const preco = parseNumber(a?.preco);
  const quartos = parseNumber(a?.quartos);
  const banheiros = parseNumber(a?.banheiros);
  const categoriaId = parseNumber(a?.categoriaId);
  if (!a || typeof a !== 'object' || !Number.isInteger(a.id) || a.id <= 0 ||
      typeof a.titulo !== 'string' || typeof a.descricao !== 'string' ||
      typeof a.localizacao !== 'string' || !Number.isFinite(preco) || preco <= 0 ||
      !Number.isInteger(quartos) || quartos < 0 || !Number.isInteger(banheiros) || banheiros < 0 ||
      !Number.isInteger(categoriaId) || categoriaId <= 0 ||
      !['published', 'reserved', 'completed', 'cancelled'].includes(a.status) ||
      (a.fotos !== undefined && (!Array.isArray(a.fotos) || !a.fotos.every((foto) => typeof foto === 'string' && foto.trim().length > 0))) ||
      (a.regras !== undefined && (!Array.isArray(a.regras) || !a.regras.every((regra) => typeof regra === 'string'))) ||
      (a.outrasRegras !== undefined && typeof a.outrasRegras !== 'string') ||
      (a.comodidades !== undefined && (!Array.isArray(a.comodidades) || !a.comodidades.every((item) => typeof item === 'string' && item.trim().length > 0))) ||
      (a.moradores !== undefined && a.moradores !== null && (!Number.isSafeInteger(a.moradores) || a.moradores < 0))) {
    throw new Error('A API retornou um anúncio em formato inválido.');
  }
  return { ...a, preco, quartos, banheiros, categoriaId };
};
