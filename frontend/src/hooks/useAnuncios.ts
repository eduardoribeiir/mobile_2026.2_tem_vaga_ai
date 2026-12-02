import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { Anuncio } from '../types';
import { listAnuncios, listMyAnuncios } from '../services/anuncios';
import { getErrorMessage } from '../services/api';

/** Carrega anúncios a cada vez que a tela ganha foco (atualiza após criar/editar/excluir). */
export function useAnuncios(categoriaId?: number, meusAnuncios = false) {
  const [data, setData] = useState<Anuncio[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (pull = false) => {
      pull ? setRefreshing(true) : setLoading(true);
      try {
        setData(await (meusAnuncios ? listMyAnuncios() : listAnuncios(categoriaId)));
        setError(null);
      } catch (e) {
        setError(getErrorMessage(e));
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [categoriaId, meusAnuncios],
  );

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  return { data, setData, loading, refreshing, error, reload: () => load(true), retry: () => load() };
}
