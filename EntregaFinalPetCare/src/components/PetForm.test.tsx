import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { PetForm } from './PetForm';

const renderForm = (onSubmit = vi.fn().mockResolvedValue(undefined)) => {
  render(
    <MemoryRouter>
      <PetForm onSubmit={onSubmit} homeHref="/" />
    </MemoryRouter>,
  );
  return onSubmit;
};

describe('PetForm', () => {
  it('valida los campos obligatorios', async () => {
    const onSubmit = renderForm();
    await userEvent.click(screen.getByRole('button', { name: 'Guardar' }));
    expect(screen.getByText('Ingresa el nombre.')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('envía los datos de la mascota', async () => {
    const onSubmit = renderForm();
    await userEvent.type(screen.getByLabelText('Nombre'), 'Bruno');
    await userEvent.type(screen.getByLabelText('Tipo de Mascota'), 'Perro');
    await userEvent.type(screen.getByLabelText('Edad'), '4a');
    await userEvent.type(screen.getByLabelText('Raza'), 'Labrador');
    await userEvent.type(screen.getByLabelText('Breve Historia Clínica'), 'Vacunas al día');
    await userEvent.click(screen.getByRole('button', { name: 'Guardar' }));
    expect(onSubmit).toHaveBeenCalledWith({ name: 'Bruno', species: 'Perro', age: '4', breed: 'Labrador', clinicalHistory: 'Vacunas al día' });
  });
});
