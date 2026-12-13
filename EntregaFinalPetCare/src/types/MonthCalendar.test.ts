import { Money } from './Money';
import { MonthCalendar } from './MonthCalendar';

describe('MonthCalendar', () => {
  it('genera enero 2026 empezando en jueves (4 vacíos, como el prototipo)', () => {
    const cal = new MonthCalendar(2026, 0);
    expect(cal.title).toBe('Enero');
    expect(cal.cells.slice(0, 4)).toEqual([null, null, null, null]);
    expect(cal.cells[4]).toEqual({ day: 1, isoDate: '2026-01-01' });
    expect(cal.cells.filter(Boolean)).toHaveLength(31);
  });

  it('navega entre meses y cambia de año', () => {
    const dec = new MonthCalendar(2026, 0).previous();
    expect([dec.year, dec.month, dec.title]).toEqual([2025, 11, 'Diciembre']);
    expect(dec.next().title).toBe('Enero');
  });

  it('formatea precios en COP', () => {
    expect(Money.format(80000)).toBe('80.000 COP');
  });
});
