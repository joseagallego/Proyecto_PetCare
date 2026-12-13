import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RemindersView } from './RemindersView';

const reminders = [{ id: 'r1', ownerId: 'u1', date: '2026-01-06', time: '09:00', title: 'Cita Veterinaria Bruno', createdAt: '' }];

describe('RemindersView', () => {
  it('muestra los recordatorios del día seleccionado', async () => {
    render(<RemindersView reminders={reminders} onAdd={vi.fn()} today={new Date(2026, 0, 6)} />);
    expect(screen.getByRole('article', { name: 'Cita Veterinaria Bruno' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('gridcell', { name: '7 de Enero' }));
    expect(screen.queryByRole('article', { name: 'Cita Veterinaria Bruno' })).not.toBeInTheDocument();
  });

  it('agrega un recordatorio en el día seleccionado', async () => {
    const onAdd = vi.fn().mockResolvedValue(undefined);
    render(<RemindersView reminders={[]} onAdd={onAdd} today={new Date(2026, 0, 6)} />);
    await userEvent.click(screen.getByRole('gridcell', { name: '20 de Enero' }));
    await userEvent.type(screen.getByLabelText('Descripción del recordatorio'), 'Desparasitar');
    await userEvent.click(screen.getByRole('button', { name: 'Agregar Recordatorio' }));
    expect(onAdd).toHaveBeenCalledWith({ date: '2026-01-20', time: '09:00', title: 'Desparasitar', place: '' });
  });
});
