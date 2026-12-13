import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useAsyncAction } from '../hooks/useAsyncAction';
import { AuthValidator, type FieldErrors } from '../services';
import { IMAGES } from '../styles/assets';
import type { PasswordResetData } from '../types';
import { AuthScene } from './AuthScene';
import { Button } from './Button';
import { FormAlert } from './FormAlert';
import { TextField } from './TextField';

export interface ForgotPasswordFormProps {
  onRequestCode: (email: string) => Promise<void>;
  onReset: (data: PasswordResetData) => Promise<void>;
  loginHref: string;
}

const SCENE_STYLE = { minHeight: 390, justifyContent: 'flex-start', paddingTop: 24 } as const;
const FORM_STYLE = { marginTop: 0, gap: 14 } as const;

/**
 * Pantalla "Recuperar Contraseña" (recuperar.html). Clerk exige un código antes de cambiar
 * la contraseña, por eso hay dos pasos: 1) correo, 2) código + nueva contraseña → Guardar.
 */
export function ForgotPasswordForm({ onRequestCode, onReset, loginHref }: ForgotPasswordFormProps) {
  const [step, setStep] = useState<'request' | 'reset'>('request');
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string>();
  const [values, setValues] = useState<PasswordResetData>({ code: '', newPassword: '' });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors<PasswordResetData>>({});

  const request = useAsyncAction(async (target: string) => {
    await onRequestCode(target);
    setStep('reset');
  });
  const reset = useAsyncAction(onReset);

  const handleRequest = async (event: FormEvent) => {
    event.preventDefault();
    const issue = AuthValidator.isValidEmail(email) ? undefined : 'Ingresa un correo válido.';
    setEmailError(issue);
    if (!issue) await request.run(email);
  };

  const handleReset = async (event: FormEvent) => {
    event.preventDefault();
    const errors = AuthValidator.validatePasswordReset(values);
    setFieldErrors(errors);
    if (AuthValidator.hasErrors(errors)) return;
    await reset.run(values);
  };

  const set = (field: keyof PasswordResetData, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  return (
    <>
      <AuthScene illustration={IMAGES.recoverIllustration} illustrationAlt="Ilustración recuperar contraseña" style={SCENE_STYLE}>
        {step === 'request' ? (
          <form className="overlay-form" style={FORM_STYLE} onSubmit={handleRequest} noValidate aria-label="Solicitar código">
            <FormAlert message={request.error?.message} />
            <TextField label="Correo Electrónico" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} error={emailError} />
            <div style={{ marginTop: 40 }}>
              <Button type="submit" style={{ minWidth: 190 }} isLoading={request.isPending} loadingText="Enviando…">
                Enviar código
              </Button>
            </div>
          </form>
        ) : (
          <form className="overlay-form" style={FORM_STYLE} onSubmit={handleReset} noValidate aria-label="Restablecer contraseña">
            <FormAlert tone="success" message={`Enviamos un código a ${email}.`} />
            <FormAlert message={reset.error?.message} />
            <TextField
              label="Código"
              placeholder="Código de 6 dígitos"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={AuthValidator.CODE_LENGTH}
              value={values.code}
              onChange={(e) => set('code', e.target.value.replace(/\D/g, ''))}
              error={fieldErrors.code}
            />
            <TextField label="Nueva Contraseña" type="password" autoComplete="new-password" value={values.newPassword} onChange={(e) => set('newPassword', e.target.value)} error={fieldErrors.newPassword} />
            <div style={{ marginTop: 24 }}>
              <Button type="submit" style={{ minWidth: 190 }} isLoading={reset.isPending} loadingText="Guardando…">
                Guardar
              </Button>
            </div>
            <Button variant="link" onClick={() => setStep('request')}>
              Usar otro correo
            </Button>
          </form>
        )}
      </AuthScene>
      <div className="auth-links" style={{ paddingTop: 8, paddingBottom: 12 }}>
        <div>
          <Link to={loginHref} className="btn-figma-pill btn-figma-pill--soft" style={{ marginTop: 0, textDecoration: 'none' }}>
            Iniciar Sesión
          </Link>
        </div>
      </div>
    </>
  );
}
