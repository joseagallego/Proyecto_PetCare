import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MonthCalendar } from '../types';
import { ReminderCalendar } from './ReminderCalendar';

describe('ReminderCalendar', () => {
  it('muestra el mes, marca días y permite seleccionar y navegar', async () => {
    const onSelect = vi.fn();
    const onNext = vi.fn();
    render(
      <ReminderCalendar calendar={new MonthCalendar(2026, 0)} selectedDate="2026-01-06" markedDates={['2026-01-10']} onSelect={onSelect} onPrevious={vi.fn()} onNext={onNext} />,
    );
    expect(screen.getByText('Enero')).toBeInTheDocument();
    expect(screen.getByRole('gridcell', { name: '6 de Enero' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('gridcell', { name: '10 de Enero, con recordatorio' })).toHaveClass('has-reminder');
    await userEvent.click(screen.getByRole('gridcell', { name: '15 de Enero' }));
    expect(onSelect).toHaveBeenCalledWith('2026-01-15');
    await userEvent.click(screen.getByRole('button', { name: 'Mes siguiente' }));
    expect(onNext).toHaveBeenCalledOnce();
  });
});
