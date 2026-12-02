import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Perfil } from '../types';
import {
  getCurrentProfile,
  loginAccount,
  logoutAccount,
  registerAccount,
  updateAccountProfile,
} from '../services/auth';
import { getErrorMessage } from '../services/api';
import { AUTH_TOKEN_KEY } from '../services/session';

const PROFILE_KEY = 'tva:profile';

interface AuthCtx {
  perfil: Perfil | null;
  loading: boolean;
  authError: string | null;
  signIn: (email: string, senha: string) => Promise<void>;
  register: (nome: string, email: string, senha: string, telefone: string) => Promise<void>;
  updatePerfil: (p: Perfil) => Promise<void>;
  signOut: () => Promise<void>;
}

const Ctx = createContext<AuthCtx>(null as unknown as AuthCtx);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [perfil, setPerfil] = useState<Perfil | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const restoreSession = async () => {
      try {
        const token = await AsyncStorage.getItem(AUTH_TOKEN_KEY);
        if (!token) {
          await AsyncStorage.removeItem(PROFILE_KEY);
          return;
        }

        try {
          const currentProfile = await getCurrentProfile();
          if (!active) return;
          setPerfil(currentProfile);
          await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(currentProfile));
        } catch (error) {
          if (axios.isAxiosError(error) && error.response?.status === 401) {
            await AsyncStorage.multiRemove([PROFILE_KEY, AUTH_TOKEN_KEY]);
          } else if (active) {
            setAuthError(getErrorMessage(error));
          }
        }
      } catch (error) {
        if (active) setAuthError(getErrorMessage(error));
      } finally {
        if (active) setLoading(false);
      }
    };

    void restoreSession();
    return () => {
      active = false;
    };
  }, []);

  const persistSession = useCallback(async (p: Perfil, token: string) => {
    await AsyncStorage.multiSet([
      [PROFILE_KEY, JSON.stringify(p)],
      [AUTH_TOKEN_KEY, token],
    ]);
    setPerfil(p);
    setAuthError(null);
  }, []);

  const signIn = useCallback(async (email: string, senha: string) => {
    const result = await loginAccount(email, senha);
    await persistSession(result.usuario, result.token);
  }, [persistSession]);

  const register = useCallback(async (nome: string, email: string, senha: string, telefone: string) => {
    const result = await registerAccount(nome, email, senha, telefone);
    await persistSession(result.usuario, result.token);
  }, [persistSession]);

  const updatePerfil = useCallback(async (p: Perfil) => {
    const updatedProfile = await updateAccountProfile(p);
    await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(updatedProfile));
    setPerfil(updatedProfile);
  }, []);

  const signOut = useCallback(async () => {
    try {
      await logoutAccount();
    } finally {
      setPerfil(null);
      setAuthError(null);
      await AsyncStorage.multiRemove([PROFILE_KEY, AUTH_TOKEN_KEY]);
    }
  }, []);

  const value = useMemo<AuthCtx>(
    () => ({
      perfil,
      loading,
      authError,
      signIn,
      register,
      updatePerfil,
      signOut,
    }),
    [perfil, loading, authError, signIn, register, updatePerfil, signOut],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
