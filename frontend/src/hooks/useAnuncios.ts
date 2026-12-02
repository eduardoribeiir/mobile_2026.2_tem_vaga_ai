import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { useFocusEffect, useIsFocused } from '@react-navigation/native';
import { Anuncio } from '../types';
import { listAnuncios, listMyAnuncios } from '../services/anuncios';
import { getErrorMessage } from '../services/api';

/** Carrega anúncios a cada vez que a tela ganha foco (atualiza após criar/editar/excluir). */
export function useAnuncios(categoriaId?: number, meusAnuncios = false) {
  const [data, setData] = useState<Anuncio[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const requestId = useRef(0);
  const inFlight = useRef(false);
  const focused = useIsFocused();

  const load = useCallback(
    async (pull = false) => {
      const currentRequest = ++requestId.current;
      inFlight.current = true;
      pull ? setRefreshing(true) : setLoading(true);
      try {
        const anuncios = await (meusAnuncios ? listMyAnuncios() : listAnuncios(categoriaId));
        if (requestId.current === currentRequest) {
          setData(anuncios);
          setError(null);
        }
      } catch (e) {
        if (requestId.current === currentRequest) setError(getErrorMessage(e));
      } finally {
        if (requestId.current === currentRequest) {
          inFlight.current = false;
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [categoriaId, meusAnuncios],
  );

  useFocusEffect(
    useCallback(() => {
      void load();
      return () => { requestId.current += 1; inFlight.current = false; };
    }, [load]),
  );

  useEffect(() => {
    if (!focused || !error) return;
    const timer = setInterval(() => {
      if (AppState.currentState === 'active' && !inFlight.current) void load(true);
    }, 5000);
    return () => clearInterval(timer);
  }, [focused, error, load]);

  return { data, setData, loading, refreshing, error, reload: () => load(true), retry: () => load() };
}
