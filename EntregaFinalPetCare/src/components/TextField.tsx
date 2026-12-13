import { useId, useState, type InputHTMLAttributes } from 'react';

export interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> {
  label: string;
  error?: string;
  hint?: string;
}

/**
 * Input crema del prototipo (figma-input): placeholder visible y etiqueta accesible oculta.
 * Si es de tipo contraseña, muestra a la derecha un botón con ojo para ver u ocultar lo escrito,
 * así el usuario no escribe a ciegas (Login, Registro y Recuperar lo heredan automáticamente).
 */
export function TextField({ label, error, hint, placeholder, type, ...inputProps }: TextFieldProps) {
  const id = useId();
  const [revealed, setRevealed] = useState(false);
  const isPassword = type === 'password';
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

  const input = (
    <input
      id={id}
      className="figma-input"
      type={isPassword && revealed ? 'text' : type}
      placeholder={placeholder ?? label}
      aria-invalid={Boolean(error)}
      aria-describedby={describedBy}
      {...inputProps}
    />
  );

  return (
    <div className="field">
      <label className="sr-only" htmlFor={id}>
        {label}
      </label>
      {isPassword ? (
        <div className="password-field">
          {input}
          <button
            type="button"
            className="password-toggle"
            aria-label={revealed ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            aria-pressed={revealed}
            aria-controls={id}
            onClick={() => setRevealed((value) => !value)}
          >
            <EyeIcon crossed={revealed} />
          </button>
        </div>
      ) : (
        input
      )}
      {error ? (
        <span id={`${id}-error`} className="field-error" role="alert">
          {error}
        </span>
      ) : hint ? (
        <span id={`${id}-hint`} className="field-hint">
          {hint}
        </span>
      ) : null}
    </div>
  );
}

/** Ícono de ojo (abierto = mostrar, tachado = ocultar), dibujado en SVG para no depender de imágenes. */
function EyeIcon({ crossed }: { crossed: boolean }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z" />
      <circle cx="12" cy="12" r="3" />
      {crossed ? <line x1="3" y1="3" x2="21" y2="21" /> : null}
    </svg>
  );
}
