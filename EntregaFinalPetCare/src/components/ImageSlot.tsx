import { useState, type ReactNode } from 'react';

export interface ImageSlotProps {
  src: string;
  alt: string;
  /** Clase del contenedor (mismas clases "slot" del prototipo). */
  className?: string;
  /** Texto de respaldo; por defecto muestra la ruta esperada, como en el prototipo. */
  fallback?: ReactNode;
}

/**
 * Espacio de imagen del prototipo: si el archivo aún no está en public/img,
 * muestra un recuadro con la ruta esperada para que se sepa qué imagen subir.
 */
export function ImageSlot({ src, alt, className = '', fallback }: ImageSlotProps) {
  const [failed, setFailed] = useState(false);
  return (
    <div className={className}>
      {failed ? (
        <span className="img-placeholder-label">{fallback ?? src.replace(/^\//, '')}</span>
      ) : (
        <img src={src} alt={alt} onError={() => setFailed(true)} />
      )}
    </div>
  );
}
