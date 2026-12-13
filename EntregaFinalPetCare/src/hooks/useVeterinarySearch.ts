import { useMemo, useState } from 'react';
import { VeterinarySearch, type Veterinary, type VeterinaryFilter } from '../types';

/** Estado de los filtros de veterinarias y resultados derivados. */
export function useVeterinarySearch(veterinaries: Veterinary[], now?: Date) {
  const [filter, setFilter] = useState<VeterinaryFilter>(VeterinarySearch.DEFAULT_FILTER);
  const results = useMemo(() => VeterinarySearch.filter(veterinaries, filter, now), [veterinaries, filter, now]);
  return { filter, setFilter, results };
}
