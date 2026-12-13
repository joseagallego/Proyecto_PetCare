import { IMAGES } from '../styles/assets';
import type { Veterinary, VeterinaryFilter } from '../types';
import { ImageSlot } from './ImageSlot';
import { VeterinaryCard } from './VeterinaryCard';
import { VeterinaryFilters } from './VeterinaryFilters';

export interface VeterinariesViewProps {
  filter: VeterinaryFilter;
  onFilterChange: (filter: VeterinaryFilter) => void;
  results: Veterinary[];
}

/** Contenido del Home "Veterinarias disponibles" (home.html — HU 03). */
export function VeterinariesView({ filter, onFilterChange, results }: VeterinariesViewProps) {
  return (
    <>
      <VeterinaryFilters filter={filter} onChange={onFilterChange} />
      <section className="figma-map-section">
        <div className="figma-map-header">Veterinarias Encontradas</div>
        <ImageSlot className="figma-map-frame" src={IMAGES.vetsMap} alt="Mapa de veterinarias en Pereira" />
      </section>
      <section className="figma-results-wrapper" aria-live="polite">
        <div className="figma-results-title">
          Resultados ({results.length} {results.length === 1 ? 'Veterinaria' : 'Veterinarias'})
        </div>
        {results.length === 0 ? <p className="empty-state">No hay veterinarias con esos filtros. Prueba ampliar la distancia o quitar "Abierto Ahora".</p> : null}
        {results.map((vet) => (
          <VeterinaryCard key={vet.id} vet={vet} />
        ))}
      </section>
    </>
  );
}
