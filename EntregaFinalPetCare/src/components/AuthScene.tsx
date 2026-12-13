import type { CSSProperties, ReactNode } from 'react';
import { ImageSlot } from './ImageSlot';

export interface AuthSceneProps {
  illustration: string;
  illustrationAlt: string;
  /** Ajustes de la escena por pantalla (min-height, padding), igual que los style inline del prototipo. */
  style?: CSSProperties;
  children: ReactNode;
}

/** "Escena" del prototipo (scene-wrapper): ilustración de fondo envolviendo el formulario. */
export function AuthScene({ illustration, illustrationAlt, style, children }: AuthSceneProps) {
  return (
    <div className="scene-wrapper" style={style}>
      <ImageSlot className="repo-image-slot" src={illustration} alt={illustrationAlt} />
      {children}
    </div>
  );
}
