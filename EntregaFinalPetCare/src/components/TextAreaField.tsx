import { useId, type TextareaHTMLAttributes } from 'react';

export interface TextAreaFieldProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'id'> {
  label: string;
  error?: string;
}

/** Área de texto del prototipo (figma-textarea), usada en "Breve Historia Clínica". */
export function TextAreaField({ label, error, placeholder, ...props }: TextAreaFieldProps) {
  const id = useId();
  return (
    <div className="field">
      <label className="sr-only" htmlFor={id}>
        {label}
      </label>
      <textarea id={id} className="figma-textarea" placeholder={placeholder ?? label} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} {...props} />
      {error ? (
        <span id={`${id}-error`} className="field-error" role="alert">
          {error}
        </span>
      ) : null}
    </div>
  );
}
