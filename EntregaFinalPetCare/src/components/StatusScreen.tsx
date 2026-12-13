import type { ReactNode } from 'react';

export interface StatusScreenProps {
  title: string;
  message?: string;
  /** Cabecera naranja (AppHeader) en las pantallas de estado con sesión. */
  header?: ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  /** Botón circular inferior (HomeIconLink). */
  footer?: ReactNode;
  loading?: boolean;
}

/**
 * Pantallas de estado del prototipo (estado-registro, estado-historial, estado-clave)
 * y estado de carga/configuración de la app.
 */
export function StatusScreen({ title, message, header, actionLabel, onAction, footer, loading = false }: StatusScreenProps) {
  return (
    <main className="android-frame">
      {header}
      <section className="figma-status-body" aria-live="polite">
        {loading ? <div className="spinner" role="progressbar" aria-label="Cargando" /> : null}
        <h1 className="figma-status-msg">{title}</h1>
        {message ? <p className="figma-status-msg" style={{ fontWeight: 500 }}>{message}</p> : null}
        {actionLabel && onAction ? (
          <button type="button" className="figma-status-link" style={{ background: 'none', border: 'none' }} onClick={onAction}>
            {actionLabel}
          </button>
        ) : null}
      </section>
      {footer ? <footer className="figma-bottom-home">{footer}</footer> : null}
    </main>
  );
}
