import { IMAGES } from '../styles/assets';
import type { Reminder } from '../types';
import { ImageSlot } from './ImageSlot';

export interface ReminderCardProps {
  reminder: Reminder;
}

/** Tarjeta gris de recordatorio (reminder-figma-card). */
export function ReminderCard({ reminder }: ReminderCardProps) {
  return (
    <article className="reminder-figma-card" aria-label={reminder.title}>
      <div className="driver-col" style={{ alignItems: 'flex-start' }}>
        <ImageSlot className="driver-avatar-slot" src={IMAGES.remindersBanner} alt="" />
        <div className="reminder-time-label">{reminder.time}</div>
      </div>
      <div className="reminder-right-col">
        <div className="transport-title">{reminder.title}</div>
        {reminder.place ? <div className="reminder-place">📍 {reminder.place}</div> : null}
      </div>
    </article>
  );
}
