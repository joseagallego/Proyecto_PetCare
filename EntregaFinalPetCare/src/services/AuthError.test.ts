import { ClerkAPIResponseError } from '@clerk/react/errors';
import { AuthError } from './AuthError';

describe('AuthError', () => {
  it('conserva un AuthError existente', () => {
    const original = new AuthError('weak_password');
    expect(AuthError.from(original)).toBe(original);
  });

  it('mapea códigos conocidos de Clerk y el campo afectado', () => {
    const err = new ClerkAPIResponseError('x', {
      data: [{ code: 'form_identifier_exists', message: 'taken', meta: { param_name: 'email_address' } }],
      status: 422,
    });
    const mapped = AuthError.from(err);
    expect(mapped.code).toBe('email_taken');
    expect(mapped.field).toBe('email_address');
  });

  it('usa el mensaje largo de Clerk para códigos desconocidos', () => {
    const err = new ClerkAPIResponseError('x', { data: [{ code: 'raro', message: 'm', long_message: 'Detalle' }], status: 400 });
    expect(AuthError.from(err)).toMatchObject({ code: 'unknown', message: 'Detalle' });
  });

  it('detecta errores de red', () => {
    expect(AuthError.from(new TypeError('Failed to fetch')).code).toBe('network');
  });

  it('normaliza cualquier otro error como unknown', () => {
    expect(AuthError.from('boom').code).toBe('unknown');
  });
});
