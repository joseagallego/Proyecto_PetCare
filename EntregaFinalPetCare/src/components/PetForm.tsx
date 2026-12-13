import { useState, type FormEvent } from 'react';
import { useAsyncAction } from '../hooks/useAsyncAction';
import { IMAGES } from '../styles/assets';
import { Pet, type PetFieldErrors, type PetInput } from '../types';
import { AuthScene } from './AuthScene';
import { Button } from './Button';
import { FormAlert } from './FormAlert';
import { HomeIconLink } from './HomeIconLink';
import { TextAreaField } from './TextAreaField';
import { TextField } from './TextField';

export interface PetFormProps {
  onSubmit: (input: PetInput) => Promise<void>;
  homeHref: string;
}

const EMPTY: PetInput = { name: '', species: '', age: '', breed: '', clinicalHistory: '' };

/** HU 02: pantalla "Cuéntanos sobre tu mascota" (registro-mascota.html). */
export function PetForm({ onSubmit, homeHref }: PetFormProps) {
  const [values, setValues] = useState<PetInput>(EMPTY);
  const [errors, setErrors] = useState<PetFieldErrors>({});
  const submit = useAsyncAction(onSubmit);

  const set = (field: keyof PetInput, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const found = Pet.validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    await submit.run(values);
  };

  return (
    <>
      <form style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }} onSubmit={handleSubmit} noValidate aria-label="Registro de mascota">
        <AuthScene illustration={IMAGES.petIllustration} illustrationAlt="Ilustración mascota Pet-Care" style={{ minHeight: 360 }}>
          <div className="pet-figma-columns">
            <div className="pet-col-stack">
              <TextField label="Nombre" value={values.name} onChange={(e) => set('name', e.target.value)} error={errors.name} />
              <TextField label="Tipo de Mascota" value={values.species} onChange={(e) => set('species', e.target.value)} error={errors.species} />
              <TextField label="Edad" inputMode="numeric" value={values.age} onChange={(e) => set('age', e.target.value.replace(/[^\d]/g, ''))} error={errors.age} />
            </div>
            <div className="pet-col-stack">
              <TextField label="Raza" value={values.breed} onChange={(e) => set('breed', e.target.value)} error={errors.breed} />
              <TextAreaField label="Breve Historia Clínica" maxLength={500} value={values.clinicalHistory} onChange={(e) => set('clinicalHistory', e.target.value)} error={errors.clinicalHistory} />
            </div>
          </div>
        </AuthScene>
        <FormAlert message={submit.error?.message} />
        <Button type="submit" style={{ marginTop: 22 }} isLoading={submit.isPending} loadingText="Guardando…">
          Guardar
        </Button>
      </form>
      <div className="auth-links">
        <HomeIconLink to={homeHref} title="Volver al Home" />
      </div>
    </>
  );
}
