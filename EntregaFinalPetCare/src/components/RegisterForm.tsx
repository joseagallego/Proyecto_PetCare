import { useState, type FormEvent } from 'react';
import { useAsyncAction } from '../hooks/useAsyncAction';
import { AuthValidator, type FieldErrors, type RegisterFormValues } from '../services';
import { IMAGES } from '../styles/assets';
import { PersonName, type SignUpData } from '../types';
import { AuthScene } from './AuthScene';
import { Button } from './Button';
import { FormAlert } from './FormAlert';
import { HomeIconLink } from './HomeIconLink';
import { TextField } from './TextField';

export interface RegisterFormProps {
  onSubmit: (data: SignUpData) => Promise<void>;
  loginHref: string;
}

const INITIAL: RegisterFormValues = { fullName: '', email: '', phone: '', password: '' };

/** HU 01 / RQF 01: pantalla "Registrarse" del prototipo (registro.html). */
export function RegisterForm({ onSubmit, loginHref }: RegisterFormProps) {
  const [values, setValues] = useState<RegisterFormValues>(INITIAL);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors<RegisterFormValues>>({});
  const submit = useAsyncAction(onSubmit);

  const set = (field: keyof RegisterFormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const errors = AuthValidator.validateRegister(values);
    setFieldErrors(errors);
    if (AuthValidator.hasErrors(errors)) return;
    const name = PersonName.parse(values.fullName);
    await submit.run({ firstName: name.firstName, lastName: name.lastName, email: values.email, phone: values.phone, password: values.password });
  };

  return (
    <>
      <AuthScene illustration={IMAGES.registerIllustration} illustrationAlt="Ilustración registro Pet-Care" style={{ minHeight: 440 }}>
        <form className="overlay-form" style={{ marginTop: 32, gap: 11 }} onSubmit={handleSubmit} noValidate aria-label="Crear cuenta">
          <FormAlert message={submit.error?.message} />
          <TextField label="Nombre completo" autoComplete="name" value={values.fullName} onChange={(e) => set('fullName', e.target.value)} error={fieldErrors.fullName} />
          <TextField label="Correo electrónico" type="email" autoComplete="email" value={values.email} onChange={(e) => set('email', e.target.value)} error={fieldErrors.email} />
          <TextField label="Teléfono de contacto" type="tel" autoComplete="tel" value={values.phone} onChange={(e) => set('phone', e.target.value)} error={fieldErrors.phone} />
          <TextField label="Crear contraseña" type="password" autoComplete="new-password" value={values.password} onChange={(e) => set('password', e.target.value)} error={fieldErrors.password} />
          {/* Contenedor requerido por la protección anti-bots de Clerk en flujos personalizados */}
          <div id="clerk-captcha" />
          <div>
            <Button type="submit" isLoading={submit.isPending} loadingText="Creando cuenta…">
              Registrarse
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
