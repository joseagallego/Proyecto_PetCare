import type { ReactNode } from 'react';
import { BrandLogo } from './BrandLogo';

export interface AuthLayoutProps {
  /** Subtítulo bajo el logo ("Bienvenido a tu app de mascotas", "Registrarse"…). */
  title: string;
  children: ReactNode;
}

/** Plantilla de Login, Registro, Mascota y Recuperar: marco Android, logo y subtítulo. */
export function AuthLayout({ title, children }: AuthLayoutProps) {
  return (
    <main className="android-frame">
      <section className="auth-container" aria-labelledby="auth-title">
        <div className="auth-top-group">
          <BrandLogo />
          <h1 id="auth-title" className="auth-subtitle">
            {title}
          </h1>
        </div>
        {children}
      </section>
    </main>
  );
}
