import { api } from './api';
import { Perfil } from '../types';

export interface AuthResponse {
  token: string;
  usuario: Perfil;
}

export async function registerAccount(
  nome: string,
  email: string,
  senha: string,
  telefone: string,
): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>('/auth/register', { nome, email, senha, telefone });
  return data;
}

export async function loginAccount(email: string, senha: string): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>('/auth/login', { email, senha });
  return data;
}

export async function getCurrentProfile(): Promise<Perfil> {
  const { data } = await api.get<{ usuario: Perfil }>('/auth/me');
  return data.usuario;
}

export async function updateAccountProfile(perfil: Perfil): Promise<Perfil> {
  const { data } = await api.patch<{ usuario: Perfil }>('/auth/me', perfil);
  return data.usuario;
}

export async function updateAccountPassword(senhaAtual: string, novaSenha: string): Promise<void> {
  await api.patch('/auth/password', { senhaAtual, novaSenha });
}

export async function logoutAccount(): Promise<void> {
  await api.post('/auth/logout');
}
