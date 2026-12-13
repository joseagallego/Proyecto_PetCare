import { VETERINARIES } from '../services/catalogData';
import { VeterinarySearch } from './VeterinarySearch';

const monday10am = new Date(2026, 0, 5, 10, 0);
const sunday10am = new Date(2026, 0, 4, 10, 0);
const monday11pm = new Date(2026, 0, 5, 23, 0);

describe('VeterinarySearch', () => {
  it('determina si una veterinaria está abierta', () => {
    const perritos = VETERINARIES[0]!;
    expect(VeterinarySearch.isOpenAt(perritos, monday10am)).toBe(true);
    expect(VeterinarySearch.isOpenAt(perritos, sunday10am)).toBe(false);
    expect(VeterinarySearch.isOpenAt(perritos, monday11pm)).toBe(false);
  });

  it('siempre deja al menos la veterinaria 24h con el filtro por defecto', () => {
    const results = VeterinarySearch.filter(VETERINARIES, VeterinarySearch.DEFAULT_FILTER, monday11pm);
    expect(results.map((v) => v.id)).toEqual(['vet-huellitas']);
  });

  it('filtra por distancia, precio y ordena por cercanía', () => {
    const results = VeterinarySearch.filter(VETERINARIES, { maxDistanceKm: 10, openNow: false, open24h: false, weekends: false, priceLevels: ['economico'] }, monday10am);
    expect(results.map((v) => v.id)).toEqual(['vet-perritos', 'vet-mascoticas', 'vet-cuba']);
    expect(results.every((v) => VeterinarySearch.priceLevel(v) === 'economico')).toBe(true);
  });

  it('genera la ruta en Google Maps', () => {
    expect(VeterinarySearch.directionsUrl(VETERINARIES[0]!)).toContain('destination=4.8133,-75.6961');
  });
});
