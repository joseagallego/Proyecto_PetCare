import { ClerkUserMapper } from './ClerkUserMapper';

const base = {
  id: 'user_1',
  firstName: 'Ana',
  lastName: null,
  imageUrl: '',
  primaryEmailAddress: { emailAddress: 'ana@correo.com' },
};

describe('ClerkUserMapper', () => {
  it('mapea a la entidad de dominio', () => {
    const user = ClerkUserMapper.toDomain(base as never);
    expect(user.toJSON()).toEqual({ id: 'user_1', email: 'ana@correo.com', firstName: 'Ana', lastName: '', imageUrl: undefined });
  });
});
