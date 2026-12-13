import { render, screen } from '@testing-library/react';
import { FormAlert } from './FormAlert';

describe('FormAlert', () => {
  it('no renderiza nada sin mensaje', () => {
    const { container } = render(<FormAlert message={null} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('usa role alert para errores y status para éxito', () => {
    render(
      <>
        <FormAlert message="Falló" />
        <FormAlert tone="success" message="Listo" />
      </>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Falló');
    expect(screen.getByRole('status')).toHaveTextContent('Listo');
  });
});
