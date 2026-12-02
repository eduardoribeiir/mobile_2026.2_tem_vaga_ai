import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from './AuthContext';
import { deleteFavorito, listFavoritos, saveFavorito } from '../services/anuncios';
import { getErrorMessage } from '../services/api';
import { AUTH_TOKEN_KEY } from '../services/session';
import { Anuncio } from '../types';

interface FavCtx {
  anuncios: Anuncio[];
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  reload: (pull?: boolean) => Promise<void>;
  isFav: (id: number) => boolean;
  toggle: (id: number) => void;
}

const Ctx = createContext<FavCtx>(null as unknown as FavCtx);
export const useFavorites = () => useContext(Ctx);

export function FavoritesProvider({ children }: { children: React.ReactNode }) {
  const { perfil } = useAuth();
  const userId = perfil?.id;
  const [anuncios, setAnuncios] = useState<Anuncio[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const current = useRef<Anuncio[]>([]);
  const epoch = useRef(0);
  const request = useRef(0);
  const fetching = useRef(false);
  const mutating = useRef(false);
  const ready = useRef(false);
  const lastError = useRef<string | null>(null);

  const sessionToken = useCallback(async (activeEpoch: number): Promise<string | null> => {
    const token = await AsyncStorage.getItem(AUTH_TOKEN_KEY);
    if (epoch.current !== activeEpoch) return null;
    if (!token) throw new Error('Sessão indisponível. Entre novamente na sua conta.');
    return token;
  }, []);

  const reload = useCallback(async (pull = false) => {
    if (!userId || fetching.current || mutating.current) return;
    const activeEpoch = epoch.current;
    const activeRequest = ++request.current;
    fetching.current = true;
    pull ? setRefreshing(true) : setLoading(true);
    try {
      const token = await sessionToken(activeEpoch);
      if (!token) return;
      const result = await listFavoritos(token);
      if (epoch.current !== activeEpoch || request.current !== activeRequest) return;
      current.current = result;
      setAnuncios(result);
      lastError.current = null;
      setError(null);
      ready.current = true;
    } catch (e) {
      if (epoch.current === activeEpoch && request.current === activeRequest) {
        ready.current = false;
        lastError.current = getErrorMessage(e);
        setError(lastError.current);
      }
    } finally {
      if (epoch.current === activeEpoch && request.current === activeRequest) {
        fetching.current = false;
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, [userId, sessionToken]);

  useEffect(() => {
    epoch.current += 1;
    request.current += 1;
    fetching.current = false;
    mutating.current = false;
    ready.current = false;
    lastError.current = null;
    current.current = [];
    setAnuncios([]);
    setError(null);
    setLoading(!!userId);
    setRefreshing(false);
    if (userId) void reload();
    return () => { epoch.current += 1; };
  }, [userId, reload]);

  const toggle = useCallback((id: number) => {
    void (async () => {
      const activeEpoch = epoch.current;
      if (!ready.current) {
        if (fetching.current) {
          Alert.alert('Aguarde', 'Os favoritos estão sendo carregados.');
          return;
        }
        await reload(true);
        if (epoch.current !== activeEpoch) return;
        if (!ready.current) {
          Alert.alert('Favoritos indisponíveis', lastError.current || 'Não foi possível carregar os favoritos.');
          return;
        }
      }
      if (mutating.current) {
        Alert.alert('Aguarde', 'Uma alteração de favoritos está em andamento.');
        return;
      }
      const wasSaved = current.current.some((item) => item.id === id);
      mutating.current = true;
      request.current += 1;
      fetching.current = false;
      setLoading(false);
      setRefreshing(false);
      try {
        const token = await sessionToken(activeEpoch);
        if (!token) return;
        if (wasSaved) {
          await deleteFavorito(id, token);
          if (epoch.current !== activeEpoch) return;
          current.current = current.current.filter((item) => item.id !== id);
        } else {
          const saved = await saveFavorito(id, token);
          if (epoch.current !== activeEpoch) return;
          current.current = [...current.current.filter((item) => item.id !== id), saved];
        }
        setAnuncios(current.current);
        lastError.current = null;
        setError(null);
      } catch (e) {
        if (epoch.current === activeEpoch) {
          ready.current = false;
          lastError.current = getErrorMessage(e);
          setError(lastError.current);
          Alert.alert('Não foi possível alterar os favoritos', lastError.current);
        }
      } finally {
        if (epoch.current === activeEpoch) mutating.current = false;
      }
    })();
  }, [reload, sessionToken]);

  const value = useMemo<FavCtx>(() => ({
    anuncios, loading, refreshing, error, reload,
    isFav: (id) => anuncios.some((item) => item.id === id),
    toggle,
  }), [anuncios, loading, refreshing, error, reload, toggle]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
