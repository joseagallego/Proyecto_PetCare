import { useState, type FormEvent } from 'react';
import { useAsyncAction } from '../hooks/useAsyncAction';
import { AuthValidator } from '../services';
import { IMAGES } from '../styles/assets';
import { AuthScene } from './AuthScene';
import { Button } from './Button';
import { FormAlert } from './FormAlert';
import { HomeIconLink } from './HomeIconLink';
import { TextField } from './TextField';

export interface VerifyEmailFormProps {
  email?: string;
  onSubmit: (code: string) => Promise<void>;
  loginHref: string;
}

/** Paso intermedio del registro exigido por Clerk: código de 6 dígitos enviado al correo. */
export function VerifyEmailForm({ email, onSubmit, loginHref }: VerifyEmailFormProps) {
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState<string>();
  const submit = useAsyncAction(onSubmit);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const issue = AuthValidator.validateCode(code);
    setCodeError(issue);
    if (issue) return;
    await submit.run(code);
  };

  return (
    <>
      <AuthScene illustration={IMAGES.registerIllustration} illustrationAlt="Ilustración registro Pet-Care" style={{ minHeight: 390 }}>
        <form className="overlay-form" onSubmit={handleSubmit} noValidate aria-label="Verificar correo">
          <FormAlert tone="success" message={email ? `Enviamos un código a ${email}.` : 'Enviamos un código a tu correo.'} />
          <FormAlert message={submit.error?.message} />
          <TextField
            label="Código de verificación"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={AuthValidator.CODE_LENGTH}
            value={code}
            onChange={(e) => {
              setCode(e.target.value.replace(/\D/g, ''));
              setCodeError(undefined);
            }}
            error={codeError}
          />
          <div>
            <Button type="submit" isLoading={submit.isPending} loadingText="Verificando…">
              Verificar
            </Button>
          </div>
        </form>
      </AuthScene>
      <div className="auth-links">
        <HomeIconLink to={loginHref} title="Volver al Login" />
      </div>
    </>
  );
}
