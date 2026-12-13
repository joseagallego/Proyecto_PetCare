import { AuthUser } from './AuthUser';

describe('AuthUser', () => {
  it('calcula nombre visible e iniciales', () => {
    const user = new AuthUser({ id: '1', email: 'ana@correo.com', firstName: 'Ana', lastName: 'Gómez' });
    expect(user.displayName).toBe('Ana Gómez');
    expect(user.initials).toBe('AG');
  });

  it('usa el correo si no hay nombre', () => {
    const user = new AuthUser({ id: '1', email: 'toby@correo.com', firstName: '', lastName: '' });
    expect(user.displayName).toBe('toby');
  });

  it('es inmutable y exige id', () => {
    const user = new AuthUser({ id: '1', email: 'a@b.co', firstName: 'A', lastName: 'B' });
    const snapshot = user.toJSON();
    snapshot.firstName = 'Z';
    expect(user.displayName).toBe('A B');
    expect(() => new AuthUser({ ...snapshot, id: '' })).toThrow();
  });
});
