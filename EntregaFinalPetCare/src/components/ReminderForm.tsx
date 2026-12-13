import { useState, type FormEvent } from 'react';
import { useAsyncAction } from '../hooks/useAsyncAction';
import { IMAGES } from '../styles/assets';
import type { ReminderInput } from '../types';
import { FormAlert } from './FormAlert';
import { ImageSlot } from './ImageSlot';

export interface ReminderFormProps {
  date: string;
  onSubmit: (input: ReminderInput) => Promise<void>;
}

/** Tarjeta "Agregar Recordatorio" del prototipo, convertida en formulario (RQF 07). */
export function ReminderForm({ date, onSubmit }: ReminderFormProps) {
  const [title, setTitle] = useState('');
  const [place, setPlace] = useState('');
  const [time, setTime] = useState('09:00');
  const submit = useAsyncAction(onSubmit);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    await submit.run({ date, time, title, place });
  };

  return (
    <form className="reminder-figma-card" onSubmit={handleSubmit} noValidate aria-label="Agregar recordatorio">
      <div className="driver-col" style={{ alignItems: 'flex-start' }}>
        <ImageSlot className="driver-avatar-slot" src={IMAGES.remindersBanner} alt="" />
        <label className="sr-only" htmlFor="reminder-time">
          Hora
        </label>
        <input id="reminder-time" type="time" className="figma-input" style={{ height: 30, fontSize: '0.66rem', padding: '0 6px' }} value={time} onChange={(e) => setTime(e.target.value)} />
      </div>
      <div className="reminder-right-col">
        <label className="sr-only" htmlFor="reminder-title">
          Descripción del recordatorio
        </label>
        <input
          id="reminder-title"
          className="figma-input"
          style={{ height: 34, fontSize: '0.7rem' }}
          placeholder="Ej: Cita Veterinaria Bruno en veterinaria Perritos"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <label className="sr-only" htmlFor="reminder-place">
          Lugar de la cita
        </label>
        <input
          id="reminder-place"
          className="figma-input"
          style={{ height: 34, fontSize: '0.7rem' }}
          placeholder="Lugar: Veterinaria Perritos, Cra. 8 #20-15"
          value={place}
          onChange={(e) => setPlace(e.target.value)}
        />
        <FormAlert message={submit.error?.message} />
        <button type="submit" className="btn-vet-pill" style={{ padding: '6px 18px' }} disabled={submit.isPending}>
          {submit.isPending ? 'Guardando…' : 'Agregar Recordatorio'}
        </button>
      </div>
    </form>
  );
}
