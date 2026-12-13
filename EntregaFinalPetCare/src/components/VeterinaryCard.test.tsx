import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { VETERINARIES } from '../services/catalogData';
import { VeterinaryCard } from './VeterinaryCard';

const vet = VETERINARIES[0]!;

describe('VeterinaryCard', () => {
  it('muestra nombre, calificación, horario y distancia', () => {
    render(<VeterinaryCard vet={vet} />);
    expect(screen.getByText(vet.name)).toBeInTheDocument();
    expect(screen.getByText('4.5')).toBeInTheDocument();
    expect(screen.getByText('Abierto hasta las 17:00')).toBeInTheDocument();
    expect(screen.getByText('2.3 kms')).toBeInTheDocument();
  });

  it('despliega detalles y enlaza a Google Maps', async () => {
    render(<VeterinaryCard vet={vet} />);
    await userEvent.click(screen.getByRole('button', { name: 'Ver Detalles' }));
    expect(screen.getByText(/Consulta: 45\.000 COP/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Como Llegar' })).toHaveAttribute('href', expect.stringContaining('google.com/maps'));
  });
});
