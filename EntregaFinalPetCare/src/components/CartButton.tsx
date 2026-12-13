import { useState } from 'react';
import { IMAGES } from '../styles/assets';
import { Money } from '../types';
import { ImageSlot } from './ImageSlot';

export interface CartButtonProps {
  count: number;
  total: number;
}

/** Ícono de carrito con contador (cart-bar-row). Al tocarlo muestra el total acumulado. */
export function CartButton({ count, total }: CartButtonProps) {
  const [open, setOpen] = useState(false);
  return (
    <div className="cart-bar-row">
      {open ? (
        <span className="food-rating-row" style={{ marginRight: 8 }} role="status">
          Total: {Money.format(total)}
        </span>
      ) : null}
      <button
        type="button"
        className="cart-icon-btn"
        style={{ background: 'none', border: 'none', cursor: 'pointer' }}
        aria-label={`Carrito de compras, ${count} productos`}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <ImageSlot src={IMAGES.cartIcon} alt="" fallback="🛒" />
        <span className="cart-badge">{count}</span>
      </button>
    </div>
  );
}
