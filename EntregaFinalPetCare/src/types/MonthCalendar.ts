/** Celda del calendario mensual: null representa los días vacíos antes del 1. */
export type CalendarCell = { day: number; isoDate: string } | null;

const MONTHS = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

/** Modelo del calendario de recordatorios (semanas de domingo a sábado, como en el prototipo). */
export class MonthCalendar {
  readonly year: number;
  /** Mes 0-11. */
  readonly month: number;

  constructor(year: number, month: number) {
    const normalized = new Date(year, month, 1);
    this.year = normalized.getFullYear();
    this.month = normalized.getMonth();
  }

  static fromDate(date: Date): MonthCalendar {
    return new MonthCalendar(date.getFullYear(), date.getMonth());
  }

  static toIso(date: Date): string {
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    return `${date.getFullYear()}-${mm}-${dd}`;
  }

  get title(): string {
    return MONTHS[this.month] ?? '';
  }

  get cells(): CalendarCell[] {
    const leading = new Date(this.year, this.month, 1).getDay();
    const days = new Date(this.year, this.month + 1, 0).getDate();
    const cells: CalendarCell[] = Array.from({ length: leading }, () => null);
    for (let day = 1; day <= days; day++) {
      cells.push({ day, isoDate: MonthCalendar.toIso(new Date(this.year, this.month, day)) });
    }
    return cells;
  }

  next(): MonthCalendar {
    return new MonthCalendar(this.year, this.month + 1);
  }

  previous(): MonthCalendar {
    return new MonthCalendar(this.year, this.month - 1);
  }
}
