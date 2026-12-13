import { AuthValidator } from './AuthValidator';

describe('AuthValidator', () => {
  it('valida correos y teléfonos', () => {
    expect(AuthValidator.isValidEmail('ana@correo.com')).toBe(true);
    expect(AuthValidator.isValidEmail('ana@correo')).toBe(false);
    expect(AuthValidator.isValidPhone('+57 300 123 4567')).toBe(true);
    expect(AuthValidator.isValidPhone('12ab')).toBe(false);
  });

  it('exige contraseñas de 8+ con letras y números', () => {
    expect(AuthValidator.passwordIssue('corta1')).toMatch(/8 caracteres/);
    expect(AuthValidator.passwordIssue('soloLetras')).toMatch(/letras y números/);
    expect(AuthValidator.passwordIssue('clave1234')).toBeUndefined();
  });

  it('valida el registro del prototipo', () => {
    const errors = AuthValidator.validateRegister({ fullName: ' ', email: 'x', phone: '3001234567', password: 'clave1234' });
    expect(Object.keys(errors).sort()).toEqual(['email', 'fullName']);
    expect(AuthValidator.hasErrors(errors)).toBe(true);
    expect(AuthValidator.hasErrors({})).toBe(false);
  });

  it('valida códigos de 6 dígitos', () => {
    expect(AuthValidator.validateCode('123456')).toBeUndefined();
    expect(AuthValidator.validateCode('12345')).toBeDefined();
  });

  it('valida el restablecimiento de contraseña', () => {
    expect(AuthValidator.validatePasswordReset({ code: '123456', newPassword: 'nueva1234' })).toEqual({});
    expect(Object.keys(AuthValidator.validatePasswordReset({ code: '1', newPassword: 'x' }))).toEqual(['code', 'newPassword']);
  });
});
