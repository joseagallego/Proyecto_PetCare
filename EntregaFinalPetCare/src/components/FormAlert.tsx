export interface FormAlertProps {
  message?: string | null;
  tone?: 'error' | 'success';
}

/** Mensaje global del formulario (errores del proveedor o confirmaciones). */
export function FormAlert({ message, tone = 'error' }: FormAlertProps) {
  if (!message) return null;
  return (
    <div className={`form-alert form-alert--${tone}`} role={tone === 'error' ? 'alert' : 'status'}>
      {message}
    </div>
  );
}
