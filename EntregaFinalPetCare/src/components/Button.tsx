import type { ButtonHTMLAttributes } from 'react';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** pill: botón amarillo del prototipo; light: píldora blanca; link: enlace subrayado. */
  variant?: 'pill' | 'light' | 'link';
  isLoading?: boolean;
  loadingText?: string;
}

const CLASSES = {
  pill: 'btn-figma-pill',
  light: 'btn-figma-pill btn-figma-pill--light',
  link: 'btn-link',
} as const;

/** Botón píldora del prototipo (btn-figma-pill) con estado de carga. */
export function Button({ variant = 'pill', isLoading = false, loadingText = 'Procesando…', children, disabled, className = '', type = 'button', ...rest }: ButtonProps) {
  return (
    <button type={type} className={`${CLASSES[variant]} ${className}`.trim()} disabled={disabled || isLoading} aria-busy={isLoading} {...rest}>
      {isLoading ? loadingText : children}
    </button>
  );
}
