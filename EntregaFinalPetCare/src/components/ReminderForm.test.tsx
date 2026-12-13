import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ReminderForm } from './ReminderForm';

describe('ReminderForm', () => {
  it('envía la fecha seleccionada, la hora y la descripción', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<ReminderForm date="2026-01-06" onSubmit={onSubmit} />);
    await userEvent.type(screen.getByLabelText('Descripción del recordatorio'), 'Vacuna rabia');
    await userEvent.click(screen.getByRole('button', { name: 'Agregar Recordatorio' }));
    expect(onSubmit).toHaveBeenCalledWith({ date: '2026-01-06', time: '09:00', title: 'Vacuna rabia', place: '' });
  });

  it('incluye el lugar de la cita (criterio HU 06)', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<ReminderForm date="2026-01-06" onSubmit={onSubmit} />);
    await userEvent.type(screen.getByLabelText('Descripción del recordatorio'), 'Baño de Bruno');
    await userEvent.type(screen.getByLabelText('Lugar de la cita'), 'Peluquería Canina');
    await userEvent.click(screen.getByRole('button', { name: 'Agregar Recordatorio' }));
    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ place: 'Peluquería Canina' }));
  });

  it('muestra el error del servicio', async () => {
    render(<ReminderForm date="2026-01-06" onSubmit={vi.fn().mockRejectedValue(new Error('Describe el recordatorio.'))} />);
    await userEvent.click(screen.getByRole('button', { name: 'Agregar Recordatorio' }));
    expect(await screen.findByRole('alert')).toBeInTheDocument();
  });
});
