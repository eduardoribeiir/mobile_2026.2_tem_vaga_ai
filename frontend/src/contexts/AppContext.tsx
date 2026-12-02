import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';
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
  const inFlight = useRef(false);

  const reloadCategorias = useCallback(async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    try {
      setCategorias(await listCategorias());
      setErr(null);
    } catch (e) {
      setErr(getErrorMessage(e));
    } finally {
      inFlight.current = false;
    }
  }, []);
  useEffect(() => {
    reloadCategorias();
  }, [reloadCategorias]);

  useEffect(() => {
    if (!categoriasError) return;
    const timer = setInterval(() => {
      if (AppState.currentState === 'active') void reloadCategorias();
    }, 5000);
    return () => clearInterval(timer);
  }, [categoriasError, reloadCategorias]);

  const value = useMemo(
    () => ({ categorias, categoriasError, reloadCategorias, filters, setFilters }),
    [categorias, categoriasError, reloadCategorias, filters],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
