import { PersonName } from './PersonName';

describe('PersonName', () => {
  it('separa nombre y apellidos', () => {
    const name = PersonName.parse('  Ana María   Gómez Ruiz ');
    expect(name.firstName).toBe('Ana');
    expect(name.lastName).toBe('María Gómez Ruiz');
    expect(name.toString()).toBe('Ana María Gómez Ruiz');
  });

  it('acepta un solo nombre y detecta vacío', () => {
    expect(PersonName.parse('Ana').lastName).toBe('');
    expect(PersonName.parse('   ').isEmpty).toBe(true);
  });
});
