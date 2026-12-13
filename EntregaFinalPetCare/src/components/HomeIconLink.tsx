import { Link } from 'react-router-dom';
import { IMAGES } from '../styles/assets';
import { ImageSlot } from './ImageSlot';

export interface HomeIconLinkProps {
  to: string;
  title: string;
}

/** Botón circular inferior del prototipo (home-icon-btn) para volver al Home o al Login. */
export function HomeIconLink({ to, title }: HomeIconLinkProps) {
  return (
    <Link to={to} className="home-icon-btn" title={title} aria-label={title}>
      <ImageSlot src={IMAGES.homeIcon} alt="" fallback="🏠" />
    </Link>
  );
}
