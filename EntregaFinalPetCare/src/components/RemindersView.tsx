import { useMemo, useState } from 'react';
import { IMAGES } from '../styles/assets';
import { MonthCalendar, type Reminder, type ReminderInput } from '../types';
import { ImageSlot } from './ImageSlot';
import { ReminderCalendar } from './ReminderCalendar';
import { ReminderCard } from './ReminderCard';
import { ReminderForm } from './ReminderForm';

export interface RemindersViewProps {
  reminders: Reminder[];
  onAdd: (input: ReminderInput) => Promise<void>;
  /** Fecha inicial (inyectable para pruebas). */
  today?: Date;
}

/** Contenido de "Calendario y Recordatorios" (calendario.html — HU 06). */
export function RemindersView({ reminders, onAdd, today }: RemindersViewProps) {
  const [initialDay] = useState(() => today ?? new Date());
  const [calendar, setCalendar] = useState(() => MonthCalendar.fromDate(initialDay));
  const [selectedDate, setSelectedDate] = useState(() => MonthCalendar.toIso(initialDay));
  const markedDates = useMemo(() => reminders.map((r) => r.date), [reminders]);
  const ofDay = reminders.filter((r) => r.date === selectedDate);

  return (
    <>
      <section className="transport-banner">
        <div className="transport-banner-title">
          Calendario y<br />
          Recordatorios
        </div>
        <ImageSlot className="cal-banner-pet" src={IMAGES.remindersBanner} alt="Mascota en el baño" />
      </section>
      <section style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <ReminderCalendar
          calendar={calendar}
          selectedDate={selectedDate}
          markedDates={markedDates}
          onSelect={setSelectedDate}
          onPrevious={() => setCalendar((c) => c.previous())}
          onNext={() => setCalendar((c) => c.next())}
        />
        <div className="reminder-list" aria-label="Recordatorios del día">
          {ofDay.map((reminder) => (
            <ReminderCard key={reminder.id} reminder={reminder} />
          ))}
        </div>
        <ReminderForm key={selectedDate} date={selectedDate} onSubmit={onAdd} />
      </section>
    </>
  );
}
