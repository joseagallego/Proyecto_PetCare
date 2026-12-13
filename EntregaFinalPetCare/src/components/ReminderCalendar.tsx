import type { MonthCalendar } from '../types';

export interface ReminderCalendarProps {
  calendar: MonthCalendar;
  selectedDate: string;
  /** Fechas (YYYY-MM-DD) que ya tienen recordatorios. */
  markedDates: string[];
  onSelect: (isoDate: string) => void;
  onPrevious: () => void;
  onNext: () => void;
}

/** Calendario con argollas del prototipo (january-cal-*), con el mes real y días marcados. */
export function ReminderCalendar({ calendar, selectedDate, markedDates, onSelect, onPrevious, onNext }: ReminderCalendarProps) {
  return (
    <div className="january-cal-outer">
      <div className="cal-rings" aria-hidden="true">
        <div className="cal-ring" />
        <div className="cal-ring" />
      </div>
      <div className="january-cal-inner">
        <div className="january-cal-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 8px' }}>
          <button type="button" onClick={onPrevious} aria-label="Mes anterior" style={{ background: 'none', border: 'none', color: 'inherit', fontSize: '1rem', cursor: 'pointer' }}>
            ‹
          </button>
          <span aria-live="polite">{calendar.title}</span>
          <button type="button" onClick={onNext} aria-label="Mes siguiente" style={{ background: 'none', border: 'none', color: 'inherit', fontSize: '1rem', cursor: 'pointer' }}>
            ›
          </button>
        </div>
        <div className="january-cal-grid" role="grid" aria-label={`${calendar.title} ${calendar.year}`}>
          {calendar.cells.map((cell, index) =>
            cell ? (
              <button
                key={cell.isoDate}
                type="button"
                role="gridcell"
                aria-selected={cell.isoDate === selectedDate}
                aria-label={`${cell.day} de ${calendar.title}${markedDates.includes(cell.isoDate) ? ', con recordatorio' : ''}`}
                className={`january-cell${cell.isoDate === selectedDate ? ' selected' : ''}${markedDates.includes(cell.isoDate) ? ' has-reminder' : ''}`}
                style={{ background: 'none', borderTop: 'none', borderLeft: 'none', fontFamily: 'inherit' }}
                onClick={() => onSelect(cell.isoDate)}
              >
                <span className="january-day-num">{cell.day}</span>
              </button>
            ) : (
              <div key={`empty-${index}`} className="january-cell" aria-hidden="true" />
            ),
          )}
        </div>
      </div>
    </div>
  );
}
