/** Recordatorio de salud o cita de la mascota (HU 06 / RQF 07). */
export interface ReminderInput {
  /** Fecha en formato YYYY-MM-DD. */
  date: string;
  /** Hora en formato HH:mm. */
  time: string;
  /** Descripción breve de la cita (p. ej. "Vacuna de Bruno"). */
  title: string;
  /** Lugar de la cita (veterinaria, peluquería…). Criterio de aceptación de la HU 06. */
  place?: string;
}

export interface Reminder extends ReminderInput {
  id: string;
  ownerId: string;
  createdAt: string;
}
