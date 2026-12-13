import { IMAGES } from '../styles/assets';
import { ImageSlot } from './ImageSlot';

export interface BrandLogoProps {
  /** "header": logo de las pantallas de acceso; "oval": logo de la cabecera naranja. */
  variant?: 'header' | 'oval';
}

/** Logo oficial de Pet-Care (ver styles/assets.ts → IMAGES.logo). */
export function BrandLogo({ variant = 'header' }: BrandLogoProps) {
  return <ImageSlot className={variant === 'header' ? 'logo-header-slot' : 'figma-oval-logo'} src={IMAGES.logo} alt="Logo Pet-Care" />;
}
