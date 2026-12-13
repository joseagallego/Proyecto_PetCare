import { render, screen } from '@testing-library/react';
import { TextAreaField } from './TextAreaField';

describe('TextAreaField', () => {
  it('renderiza el área con clase del prototipo y error accesible', () => {
    render(<TextAreaField label="Breve Historia Clínica" error="Muy largo" />);
    const area = screen.getByLabelText('Breve Historia Clínica');
    expect(area).toHaveClass('figma-textarea');
    expect(area).toHaveAccessibleDescription('Muy largo');
  });
});
