import axios from 'axios';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AUTH_TOKEN_KEY } from './session';

const metroHost = Constants.expoConfig?.hostUri?.replace(/:\d+$/, '');
const defaultApiUrl = metroHost
  ? `http://${metroHost}:3001`
  : Platform.OS === 'android'
    ? 'http://10.0.2.2:3001'
    : 'http://localhost:3001';

export const API_URL = (process.env.EXPO_PUBLIC_API_URL || defaultApiUrl).replace(/\/$/, '');

export const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use(async (config) => {
  if (!config.headers.Authorization) {
    const token = await AsyncStorage.getItem(AUTH_TOKEN_KEY);
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/** Converte qualquer erro de requisição em mensagem legível. */
export function getErrorMessage(e: unknown): string {
  if (axios.isAxiosError(e)) {
    if (!e.response) {
      return `Não foi possível conectar ao servidor (${API_URL}). Verifique se a API está rodando e se a URL está correta.`;
    }
    if (e.response.status === 404 && (
      e.config?.url === '/auth/login' ||
      e.config?.url === '/auth/register' ||
      (e.config?.url?.startsWith('/auth/') && e.response.data?.erro === 'Rota não encontrada.')
    )) {
      return `A API em ${API_URL} não possui autenticação. Inicie o backend atualizado deste projeto e reinicie o Expo.`;
    }
    if (e.response.status === 404 && e.config?.url?.startsWith('/favoritos') &&
        e.response.data?.erro === 'Rota não encontrada.') {
      return `A API em ${API_URL} não possui favoritos. Inicie o backend atualizado deste projeto.`;
    }
    const d: any = e.response.data;
    const msg =
      (typeof d === 'string' && d) || d?.mensagem || d?.message || d?.erro || d?.error;
    if (msg) return String(msg);
    if (e.response.status === 404) return 'Recurso não encontrado.';
    if (e.response.status === 409) return 'Conflito com uma regra de negócio.';
    if (e.response.status >= 500) return 'Erro interno no servidor.';
    return `Erro na requisição (HTTP ${e.response.status}).`;
  }
  return e instanceof Error ? e.message : 'Erro inesperado.';
}

/** Aceita arrays diretos (contrato atual da API) e formatos envelopados. */
export function unwrapList<T>(d: any, keys: string[]): T[] {
  if (Array.isArray(d)) return d;
  for (const k of keys) if (Array.isArray(d?.[k])) return d[k];
  throw new Error('A API retornou uma lista em formato inválido.');
}

export function unwrapItem<T>(d: any, keys: string[]): T {
  for (const k of keys) if (d?.[k] && typeof d[k] === 'object') return d[k];
  return d as T;
}
