import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Categoria } from '../types';
import { listCategorias } from '../services/categorias';
import { getErrorMessage } from '../services/api';

export interface Filters {
  precoMax?: number;
  categoriaId?: number; // enviado à API (?categoriaId=)
  quartosMin?: number; // aplicado no app (a API só filtra por categoria)
}

interface AppCtx {
  categorias: Categoria[];
  categoriasError: string | null;
  reloadCategorias: () => Promise<void>;
  filters: Filters;
  setFilters: (f: Filters) => void;
}
const Ctx = createContext<AppCtx>(null as unknown as AppCtx);
export const useApp = () => useContext(Ctx);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [categoriasError, setErr] = useState<string | null>(null);
  const [filters, setFilters] = useState<Filters>({});

  const reloadCategorias = useCallback(async () => {
    try {
      setCategorias(await listCategorias());
      setErr(null);
    } catch (e) {
      setErr(getErrorMessage(e));
    }
  }, []);
  useEffect(() => {
    reloadCategorias();
  }, [reloadCategorias]);

  const value = useMemo(
    () => ({ categorias, categoriasError, reloadCategorias, filters, setFilters }),
    [categorias, categoriasError, reloadCategorias, filters],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
