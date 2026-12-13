import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useAsyncAction } from '../hooks/useAsyncAction';
import { AuthValidator, type FieldErrors } from '../services';
import { IMAGES } from '../styles/assets';
import type { SignInCredentials } from '../types';
import { AuthScene } from './AuthScene';
import { Button } from './Button';
import { FormAlert } from './FormAlert';
import { TextField } from './TextField';

export interface LoginFormProps {
  onSubmit: (credentials: SignInCredentials) => Promise<void>;
  onGoogle: () => Promise<void>;
  registerHref: string;
  forgotPasswordHref: string;
}

/** HU 01: pantalla "Iniciar Sesión" del prototipo (index.html) + acceso con Google. */
export function LoginForm({ onSubmit, onGoogle, registerHref, forgotPasswordHref }: LoginFormProps) {
  const [values, setValues] = useState<SignInCredentials>({ email: '', password: '' });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors<SignInCredentials>>({});
  const submit = useAsyncAction(onSubmit);
  const google = useAsyncAction(onGoogle);

  const update = (field: keyof SignInCredentials, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const errors = AuthValidator.validateSignIn(values);
    setFieldErrors(errors);
    if (AuthValidator.hasErrors(errors)) return;
    await submit.run(values);
  };

  const busy = submit.isPending || google.isPending;

  return (
    <>
      <AuthScene illustration={IMAGES.loginIllustration} illustrationAlt="Ilustración cuidadora Pet-Care">
        <form className="overlay-form" onSubmit={handleSubmit} noValidate aria-label="Iniciar sesión">
          <FormAlert message={submit.error?.message ?? google.error?.message} />
          <TextField
            label="Correo electrónico"
            placeholder="Usuario o correo electrónico"
            type="email"
            autoComplete="email"
            value={values.email}
            onChange={(e) => update('email', e.target.value)}
            error={fieldErrors.email}
          />
          <TextField label="Contraseña" type="password" autoComplete="current-password" value={values.password} onChange={(e) => update('password', e.target.value)} error={fieldErrors.password} />
          <div>
            <Button type="submit" isLoading={submit.isPending} loadingText="Ingresando…" disabled={busy}>
              Ingresar
            </Button>
          </div>
          <div>
            <Button variant="light" onClick={() => void google.run()} isLoading={google.isPending} loadingText="Redirigiendo…" disabled={busy}>
              Continuar con Google
            </Button>
          </div>
        </form>
      </AuthScene>
      <nav className="auth-links" aria-label="Opciones de cuenta">
        <Link to={forgotPasswordHref}>¿Olvidaste tu contraseña?</Link>
        <Link to={registerHref}>
          ¿No tienes cuenta? <strong>Regístrate</strong>
        </Link>
      </nav>
    </>
  );
}
