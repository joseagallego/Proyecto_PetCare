import { useState } from 'react';
import { Money, VeterinarySearch, type Veterinary } from '../types';
import { ImageSlot } from './ImageSlot';

export interface VeterinaryCardProps {
  vet: Veterinary;
}

/** Tarjeta de resultado de veterinaria (vet-result-card). */
export function VeterinaryCard({ vet }: VeterinaryCardProps) {
  const [showDetails, setShowDetails] = useState(false);
  const detailsId = `${vet.id}-detalles`;
  return (
    <article className="vet-result-card" aria-label={vet.name}>
      <div className="vet-card-top">
        <ImageSlot className="vet-photo-slot" src={vet.image} alt={vet.name} />
        <div className="vet-details-col">
          <div className="vet-name">{vet.name}</div>
          <div className="vet-stars">
            ★★★★★ <span>{vet.rating.toFixed(1)}</span>
          </div>
          <div className="vet-hours-row">
            <span>{VeterinarySearch.scheduleLabel(vet)}</span>
            <span>{vet.distanceKm} kms</span>
          </div>
        </div>
      </div>
      {showDetails ? (
        <div id={detailsId} className="vet-details-extra">
          <div>📍 {vet.address}</div>
          <div>📞 {vet.phone}</div>
          <div>
            Consulta: {Money.format(vet.consultPrice)} ({VeterinarySearch.priceLevel(vet) === 'premium' ? 'Premium' : 'Económico'})
          </div>
          <div>{vet.openWeekends || vet.open24h ? 'Atiende fines de semana' : 'Lunes a viernes'}</div>
        </div>
      ) : null}
      <div className="vet-card-actions">
        <button type="button" className="btn-vet-pill" aria-expanded={showDetails} aria-controls={detailsId} onClick={() => setShowDetails((v) => !v)}>
          {showDetails ? 'Ocultar Detalles' : 'Ver Detalles'}
        </button>
        <a className="btn-vet-pill" href={VeterinarySearch.directionsUrl(vet)} target="_blank" rel="noopener noreferrer">
          Como Llegar
        </a>
      </div>
    </article>
  );
}
