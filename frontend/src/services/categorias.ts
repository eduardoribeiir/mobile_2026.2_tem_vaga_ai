import { api, unwrapList } from './api';
import { Categoria } from '../types';

export async function listCategorias(): Promise<Categoria[]> {
  const { data } = await api.get('/categorias');
  return unwrapList<Categoria>(data, ['categorias', 'data']);
}
