import { IMAGES } from '../styles/assets';
import type { AuthUser } from '../types';
import { BrandLogo } from './BrandLogo';
import { ImageSlot } from './ImageSlot';

export interface AppHeaderProps {
  user: AuthUser | null;
  /** Si se omite no aparece "Salir" (pantallas de estado del prototipo). */
  onSignOut?: () => void;
  isSigningOut?: boolean;
}

/** Cabecera naranja del prototipo (figma-top-banner): logo ovalado, saludo, "Salir" y avatar. */
export function AppHeader({ user, onSignOut, isSigningOut = false }: AppHeaderProps) {
  const firstName = user?.displayName.split(' ')[0] ?? '';
  return (
    <header className="figma-top-banner">
      <BrandLogo variant="oval" />
      <div className="figma-user-area">
        <div className="figma-user-links">
          <span>Hola, {firstName}</span>
          {onSignOut ? (
            <button type="button" onClick={onSignOut} disabled={isSigningOut}>
              {isSigningOut ? 'Saliendo…' : 'Salir'}
            </button>
          ) : null}
        </div>
        <ImageSlot className="figma-avatar-box" src={user?.imageUrl ?? IMAGES.defaultAvatar} alt={`Avatar ${firstName}`} fallback={user?.initials ?? ''} />
      </div>
    </header>
  );
}
