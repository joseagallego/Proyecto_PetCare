import { IMAGES } from '../styles/assets';
import type { TransportOption } from '../types';
import { ImageSlot } from './ImageSlot';
import { TransportCard } from './TransportCard';

export interface TransportViewProps {
  options: TransportOption[];
  requestedIds: string[];
  onRequest: (optionId: string) => void;
}

/** Contenido de "Transporte Disponible" (transporte.html — HU 04 / RQF 04). */
export function TransportView({ options, requestedIds, onRequest }: TransportViewProps) {
  return (
    <>
      <section className="transport-banner">
        <div className="transport-banner-title">Servicio de Transporte</div>
        <ImageSlot className="transport-banner-icon" src={IMAGES.vanIcon} alt="Icono transporte" />
      </section>
      <section className="transport-list-box" aria-label="Opciones de transporte">
        <div className="transport-count-title">Transporte ({options.length} Opciones)</div>
        {options.map((option) => (
          <TransportCard key={option.id} option={option} requested={requestedIds.includes(option.id)} onRequest={onRequest} />
        ))}
      </section>
    </>
  );
}
