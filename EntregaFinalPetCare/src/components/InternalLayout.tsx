import type { ReactNode } from 'react';
import type { AuthUser } from '../types';
import { AppHeader } from './AppHeader';
import { HomeIconLink } from './HomeIconLink';
import { ServiceTabs, type ServiceTab } from './ServiceTabs';

export interface InternalLayoutProps {
  user: AuthUser | null;
  tabs: readonly ServiceTab[];
  onSignOut: () => void;
  isSigningOut?: boolean;
  /** Ruta del botón inferior "Home"; se omite en la propia pantalla Home. */
  homeHref?: string;
  children: ReactNode;
}

/** Estructura de las pantallas internas: cabecera naranja + pestañas + contenido + botón Home. */
export function InternalLayout({ user, tabs, onSignOut, isSigningOut, homeHref, children }: InternalLayoutProps) {
  return (
    <main className="android-frame">
      <AppHeader user={user} onSignOut={onSignOut} isSigningOut={isSigningOut} />
      <ServiceTabs tabs={tabs} />
      {children}
      {homeHref ? (
        <footer className="figma-bottom-home">
          <HomeIconLink to={homeHref} title="Volver al Home" />
        </footer>
      ) : null}
    </main>
  );
}
