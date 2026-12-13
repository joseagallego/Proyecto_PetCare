import css from './global.css?raw';
import { colors, frameMaxWidth, typography } from './tokens';

/**
 * Los tokens de TypeScript deben coincidir con la hoja de estilos del prototipo:
 * si alguien cambia un color en global.css y no en tokens.ts (o al revés), esta prueba lo detecta.
 */
describe('tokens de diseño', () => {
  it.each(Object.entries(colors))('el color %s (%s) existe en global.css', (_name, hex) => {
    expect(css.toUpperCase()).toContain(hex.toUpperCase());
  });

  it('usa la tipografía Poppins y el ancho del marco del prototipo', () => {
    expect(typography.family).toContain('Poppins');
    expect(css).toContain('Poppins');
    expect(css).toContain(`${frameMaxWidth}px`);
  });
});
