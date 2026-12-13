import { Money, type TransportOption } from '../types';
import { ImageSlot } from './ImageSlot';

export interface TransportCardProps {
  option: TransportOption;
  requested: boolean;
  onRequest: (optionId: string) => void;
}

/** Tarjeta de transporte (transport-card) con botón "Solicitar" (HU 04). */
export function TransportCard({ option, requested, onRequest }: TransportCardProps) {
  return (
    <article className="transport-card" aria-label={option.description}>
      <div className="transport-card-main">
        <div className="driver-col">
          <ImageSlot className="driver-avatar-slot" src={option.driverImage} alt={option.driverName} />
          <div className="food-rating-row">
            {option.rating.toFixed(1)} <span>★★★★★</span>
          </div>
        </div>
        <div className="transport-mid-col">
          <div className="transport-title">{option.description}</div>
          <div className="food-price-pill">Desde {Money.format(option.priceFrom)}</div>
          <button type="button" className="btn-vet-pill" disabled={requested} onClick={() => onRequest(option.id)}>
            {requested ? '✓ Solicitado' : 'Solicitar'}
          </button>
        </div>
        <ImageSlot className="transport-vehicle-slot" src={option.vehicleImage} alt={option.vehicle === 'van' ? 'Vehículo van' : 'Motocicleta'} />
      </div>
      <div className="transport-amenities">{option.amenities.join(', ')}</div>
    </article>
  );
}
