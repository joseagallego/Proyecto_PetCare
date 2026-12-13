import { IMAGES } from '../styles/assets';
import type { FoodFilter, PetType, PriceOrder } from '../types';
import { ImageSlot } from './ImageSlot';

export interface FoodFiltersProps {
  filter: FoodFilter;
  onChange: (filter: FoodFilter) => void;
}

/** Banner naranja "Alimento de Mascotas" con orden de precios y tipo de mascota (RQF 06). */
export function FoodFilters({ filter, onChange }: FoodFiltersProps) {
  return (
    <section className="food-filter-banner" aria-label="Filtros de alimento">
      <div className="food-filter-left">
        <div className="food-banner-title">Alimento de Mascotas</div>
        <div className="food-filter-sub">Filtrar Precios</div>
        <div className="food-selects-row">
          <select className="figma-pill-select" aria-label="Ordenar por precio" value={filter.order} onChange={(e) => onChange({ ...filter, order: e.target.value as PriceOrder })}>
            <option value="desc">Precios de Mayor a Menor</option>
            <option value="asc">Precios de Menor a Mayor</option>
          </select>
          <select className="figma-pill-select" aria-label="Tipo de mascota" value={filter.petType} onChange={(e) => onChange({ ...filter, petType: e.target.value as PetType | 'todos' })}>
            <option value="todos">Tipo de Mascota</option>
            <option value="perro">Perros</option>
            <option value="gato">Gatos</option>
          </select>
        </div>
      </div>
      <ImageSlot className="food-bowl-slot" src={IMAGES.foodBowl} alt="Plato de alimento" />
    </section>
  );
}
