import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

/** Favoritos persistidos LOCALMENTE (ids). O backend não possui recurso de favoritos. */
const KEY = 'tva:favoritos';

interface FavCtx {
  ids: number[];
  isFav: (id: number) => boolean;
  toggle: (id: number) => void;
}
const Ctx = createContext<FavCtx>(null as unknown as FavCtx);
export const useFavorites = () => useContext(Ctx);

export function FavoritesProvider({ children }: { children: React.ReactNode }) {
  const [ids, setIds] = useState<number[]>([]);
  useEffect(() => {
    AsyncStorage.getItem(KEY).then((v) => v && setIds(JSON.parse(v))).catch(() => {});
  }, []);
  const value = useMemo<FavCtx>(
    () => ({
      ids,
      isFav: (id) => ids.includes(id),
      toggle: (id) =>
        setIds((cur) => {
          const next = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
          AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
          return next;
        }),
    }),
    [ids],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
