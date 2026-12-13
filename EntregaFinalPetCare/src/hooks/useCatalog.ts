import { useEffect, useState } from 'react';
import { useServices } from '../providers/contexts';
import type { FoodProduct, ICatalogApi, TransportOption, Veterinary } from '../types';

export interface CatalogState {
  veterinaries: Veterinary[];
  foods: FoodProduct[];
  transportOptions: TransportOption[];
  isLoading: boolean;
  error: Error | null;
}

/** Carga el catálogo de servicios desde la fuente inyectada (backend simulado o local). */
export function useCatalog(api?: ICatalogApi): CatalogState {
  const fromContext = useServices().catalog;
  const source = api ?? fromContext;
  const [state, setState] = useState<CatalogState>({ veterinaries: [], foods: [], transportOptions: [], isLoading: true, error: null });

  useEffect(() => {
    let active = true;
    Promise.all([source.getVeterinaries(), source.getFoods(), source.getTransportOptions()])
      .then(([veterinaries, foods, transportOptions]) => {
        if (active) setState({ veterinaries, foods, transportOptions, isLoading: false, error: null });
      })
      .catch((reason: unknown) => {
        if (active) setState((s) => ({ ...s, isLoading: false, error: reason instanceof Error ? reason : new Error(String(reason)) }));
      });
    return () => {
      active = false;
    };
  }, [source]);

  return state;
}
