import type { PriceLevel, VeterinaryFilter } from '../types';

export interface VeterinaryFiltersProps {
  filter: VeterinaryFilter;
  onChange: (filter: VeterinaryFilter) => void;
}

const SCHEDULE_OPTIONS = [
  { key: 'openNow', label: 'Abierto Ahora' },
  { key: 'open24h', label: '24 Horas' },
  { key: 'weekends', label: 'Fines de Semana' },
] as const;

const PRICE_OPTIONS: { level: PriceLevel; label: string }[] = [
  { level: 'economico', label: 'Económico' },
  { level: 'premium', label: 'Premium' },
];

/** Panel naranja de filtros del Home (distancia, horario y precio — RQF 03). */
export function VeterinaryFilters({ filter, onChange }: VeterinaryFiltersProps) {
  const togglePrice = (level: PriceLevel) => {
    const levels = filter.priceLevels.includes(level) ? filter.priceLevels.filter((l) => l !== level) : [...filter.priceLevels, level];
    onChange({ ...filter, priceLevels: levels });
  };

  return (
    <section className="figma-filter-panel" aria-label="Filtros de búsqueda de veterinarias">
      <div>
        <label className="filter-col-title" htmlFor="vet-distance" style={{ display: 'block' }}>
          Filtros de Búsqueda de Veterinarias
          <br />
          Distancia Máxima (Kms)
        </label>
        <input
          id="vet-distance"
          type="range"
          className="filter-range-input"
          min={1}
          max={50}
          value={filter.maxDistanceKm}
          onChange={(e) => onChange({ ...filter, maxDistanceKm: Number(e.target.value) })}
        />
        <div className="filter-range-labels">
          <span>1 - {filter.maxDistanceKm} kms</span>
          <span>1 - 50 kms</span>
        </div>
      </div>

      <div>
        <div className="filter-col-title">Horario de Atención</div>
        <div className="filter-check-list">
          {SCHEDULE_OPTIONS.map((option) => (
            <label key={option.key} className="filter-check-item">
              <input type="checkbox" checked={filter[option.key]} onChange={() => onChange({ ...filter, [option.key]: !filter[option.key] })} />
              <span className={`filter-dot${filter[option.key] ? ' checked' : ''}`} aria-hidden="true" />
              <span className="filter-tag-gray">{option.label}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <div className="filter-col-title">Rango de Precios</div>
        <div className="filter-check-list" style={{ gap: 10 }}>
          {PRICE_OPTIONS.map((option) => {
            const selected = filter.priceLevels.includes(option.level);
            return (
              <button key={option.level} type="button" className={`filter-tag-gray${selected ? ' selected' : ''}`} aria-pressed={selected} onClick={() => togglePrice(option.level)}>
                {option.label}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
