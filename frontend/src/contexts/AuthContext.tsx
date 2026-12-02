import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';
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
  const generation = useRef(0);
  const restoring = useRef<{ generation: number; promise: Promise<void> } | null>(null);
  const authenticating = useRef(false);

  const restoreSession = useCallback((): Promise<void> => {
    if (authenticating.current) return Promise.resolve();
    if (restoring.current) {
      const pending = restoring.current;
      return pending.generation === generation.current
        ? pending.promise
        : pending.promise.then(() => restoreSession());
    }
    const current = generation.current;
    const operation = (async () => {
      try {
        const token = await AsyncStorage.getItem(AUTH_TOKEN_KEY);
        if (generation.current !== current) return;
        if (!token) {
          await AsyncStorage.removeItem(PROFILE_KEY);
          if (generation.current === current) setAuthError(null);
          return;
        }

        try {
          const currentProfile = await getCurrentProfile();
          if (generation.current !== current) return;
          await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(currentProfile));
          if (generation.current !== current) return;
          setPerfil(currentProfile);
          setAuthError(null);
        } catch (error) {
          if (generation.current !== current) return;
          if (axios.isAxiosError(error) && error.response?.status === 401) {
            await AsyncStorage.multiRemove([PROFILE_KEY, AUTH_TOKEN_KEY]);
            if (generation.current === current) setAuthError(null);
          } else {
            setAuthError(getErrorMessage(error));
          }
        }
      } catch (error) {
        if (generation.current === current) setAuthError(getErrorMessage(error));
      } finally {
        if (generation.current === current) setLoading(false);
      }
    })();
    restoring.current = { generation: current, promise: operation };
    void operation.finally(() => {
      if (restoring.current?.promise === operation) restoring.current = null;
    });
    return operation;
  }, []);

  useEffect(() => {
    void restoreSession();
    return () => {
      generation.current += 1;
    };
  }, [restoreSession]);

  useEffect(() => {
    if (!authError || perfil) return;
    const timer = setInterval(() => {
      if (AppState.currentState === 'active') void restoreSession();
    }, 5000);
    return () => clearInterval(timer);
  }, [authError, perfil, restoreSession]);

  const persistSession = useCallback(async (p: Perfil, token: string) => {
    await AsyncStorage.multiSet([
      [PROFILE_KEY, JSON.stringify(p)],
      [AUTH_TOKEN_KEY, token],
    ]);
    setPerfil(p);
    setAuthError(null);
  }, []);

  const signIn = useCallback(async (email: string, senha: string) => {
    generation.current += 1;
    authenticating.current = true;
    try {
      await restoring.current?.promise;
      const result = await loginAccount(email, senha);
      await persistSession(result.usuario, result.token);
    } finally {
      authenticating.current = false;
    }
  }, [persistSession]);

  const register = useCallback(async (nome: string, email: string, senha: string, telefone: string) => {
    generation.current += 1;
    authenticating.current = true;
    try {
      await restoring.current?.promise;
      const result = await registerAccount(nome, email, senha, telefone);
      await persistSession(result.usuario, result.token);
    } finally {
      authenticating.current = false;
    }
  }, [persistSession]);

  const updatePerfil = useCallback(async (p: Perfil) => {
    const updatedProfile = await updateAccountProfile(p);
    await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(updatedProfile));
    setPerfil(updatedProfile);
  }, []);

  const signOut = useCallback(async () => {
    generation.current += 1;
    try {
      await restoring.current?.promise;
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
