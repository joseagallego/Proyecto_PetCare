import { ClerkAPIResponseError } from '@clerk/react/errors';
import { AuthError } from './AuthError';
import { ClerkAuthService, type ClerkPort } from './ClerkAuthService';

/** Doble de prueba de Clerk: solo lo que usa el servicio. */
function makeClerk(overrides: Record<string, unknown> = {}) {
  const signIn = {
    create: vi.fn().mockResolvedValue({ status: 'complete', createdSessionId: 'sess_1' }),
    attemptFirstFactor: vi.fn().mockResolvedValue({ status: 'complete', createdSessionId: 'sess_2' }),
    authenticateWithRedirect: vi.fn().mockResolvedValue(undefined),
  };
  const prepareEmailAddressVerification = vi.fn().mockResolvedValue(undefined);
  const signUp = {
    create: vi.fn().mockResolvedValue({ status: 'missing_requirements', unverifiedFields: ['email_address'], createdSessionId: null, prepareEmailAddressVerification }),
    attemptEmailAddressVerification: vi.fn().mockResolvedValue({ status: 'complete', createdSessionId: 'sess_3' }),
  };
  const clerk = {
    loaded: true,
    client: { signIn, signUp },
    setActive: vi.fn().mockResolvedValue(undefined),
    signOut: vi.fn().mockResolvedValue(undefined),
    session: { getToken: vi.fn().mockResolvedValue('jwt.token') },
    ...overrides,
  };
  const service = new ClerkAuthService(clerk as unknown as ClerkPort, { ssoCallbackUrl: '/sso-callback', afterAuthUrl: '/' });
  return { clerk, signIn, signUp, prepareEmailAddressVerification, service };
}

const clerkError = (code: string) =>
  new ClerkAPIResponseError('error', { data: [{ code, message: code, long_message: `long ${code}` }], status: 422 });

describe('ClerkAuthService', () => {
  it('inicia sesión y activa la sesión creada', async () => {
    const { service, signIn, clerk } = makeClerk();
    await service.signIn({ email: ' ana@correo.com ', password: 'x' });
    expect(signIn.create).toHaveBeenCalledWith({ identifier: 'ana@correo.com', password: 'x' });
    expect(clerk.setActive).toHaveBeenCalledWith({ session: 'sess_1' });
  });

  it('exige un paso extra si el sign-in no queda completo (2FA)', async () => {
    const { service, signIn, clerk } = makeClerk();
    signIn.create.mockResolvedValueOnce({ status: 'needs_second_factor', createdSessionId: null });
    await expect(service.signIn({ email: 'a@b.co', password: 'x' })).rejects.toMatchObject({ code: 'missing_requirements' });
    expect(clerk.setActive).not.toHaveBeenCalled();
  });

  it('traduce errores de Clerk a errores de dominio', async () => {
    const { service, signIn } = makeClerk();
    signIn.create.mockRejectedValueOnce(clerkError('form_password_incorrect'));
    await expect(service.signIn({ email: 'a@b.co', password: 'x' })).rejects.toEqual(new AuthError('invalid_credentials'));
  });

  it('falla con not_ready si Clerk no ha cargado', async () => {
    const { service } = makeClerk({ loaded: false });
    await expect(service.signIn({ email: 'a@b.co', password: 'x' })).rejects.toMatchObject({ code: 'not_ready' });
  });

  it('registra con rol en metadatos y pide verificar el correo', async () => {
    const { service, signUp, prepareEmailAddressVerification } = makeClerk();
    const outcome = await service.signUp({ firstName: 'Ana', lastName: 'G', email: 'ana@correo.com', phone: '3001234567', password: 'clave1234' });
    expect(outcome).toBe('needs_email_verification');
    expect(signUp.create).toHaveBeenCalledWith(expect.objectContaining({ emailAddress: 'ana@correo.com', unsafeMetadata: { phone: '3001234567' } }));
    expect(prepareEmailAddressVerification).toHaveBeenCalledWith({ strategy: 'email_code' });
  });

  it('completa el registro sin verificación cuando Clerk lo permite', async () => {
    const { service, signUp, clerk } = makeClerk();
    signUp.create.mockResolvedValueOnce({ status: 'complete', createdSessionId: 'sess_9', unverifiedFields: [] });
    await expect(service.signUp({ firstName: 'A', lastName: 'B', email: 'a@b.co', phone: '', password: 'clave1234' })).resolves.toBe('complete');
    expect(clerk.setActive).toHaveBeenCalledWith({ session: 'sess_9' });
  });

  it('verifica el correo y activa la sesión', async () => {
    const { service, signUp, clerk } = makeClerk();
    await service.verifyEmail(' 123456 ');
    expect(signUp.attemptEmailAddressVerification).toHaveBeenCalledWith({ code: '123456' });
    expect(clerk.setActive).toHaveBeenCalledWith({ session: 'sess_3' });
  });

    it('no reenvía el código si el correo ya estaba verificado y activa la sesión', async () => {
    const { service, signUp, clerk } = makeClerk();
    Object.assign(signUp, { status: 'complete', createdSessionId: 'sess_4', verifications: { emailAddress: { status: 'verified' } } });
    await service.verifyEmail('123456');
    expect(signUp.attemptEmailAddressVerification).not.toHaveBeenCalled();
    expect(clerk.setActive).toHaveBeenCalledWith({ session: 'sess_4' });
  });

  it('explica qué campo exige Clerk cuando el registro queda incompleto', async () => {
    const { service, signUp } = makeClerk();
    signUp.attemptEmailAddressVerification.mockResolvedValueOnce({ status: 'missing_requirements', createdSessionId: null, missingFields: ['phone_number'], unverifiedFields: [] });
    await expect(service.verifyEmail('123456')).rejects.toMatchObject({ code: 'missing_requirements', message: expect.stringContaining('número de teléfono') });
  });


  it('gestiona la recuperación de contraseña', async () => {
    const { service, signIn, clerk } = makeClerk();
    await service.requestPasswordReset('ana@correo.com');
    expect(signIn.create).toHaveBeenCalledWith({ strategy: 'reset_password_email_code', identifier: 'ana@correo.com' });
    await service.resetPassword({ code: '111111', newPassword: 'nueva1234' });
    expect(signIn.attemptFirstFactor).toHaveBeenCalledWith({ strategy: 'reset_password_email_code', code: '111111', password: 'nueva1234' });
    expect(clerk.setActive).toHaveBeenCalledWith({ session: 'sess_2' });
  });

  it('redirige a Google con las URLs configuradas', async () => {
    const { service, signIn } = makeClerk();
    await service.signInWithOAuth('google');
    expect(signIn.authenticateWithRedirect).toHaveBeenCalledWith({ strategy: 'oauth_google', redirectUrl: '/sso-callback', redirectUrlComplete: '/' });
  });

  it('expone el JWT de sesión y cierra sesión', async () => {
    const { service, clerk } = makeClerk();
    await expect(service.getAccessToken()).resolves.toBe('jwt.token');
    await service.signOut();
    expect(clerk.signOut).toHaveBeenCalled();
  });

  it('devuelve null como token sin sesión', async () => {
    const { service } = makeClerk({ session: null });
    await expect(service.getAccessToken()).resolves.toBeNull();
  });
});
