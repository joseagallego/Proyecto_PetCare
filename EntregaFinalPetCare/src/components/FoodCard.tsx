import { useEffect, useState } from 'react';
import { Money, type FoodProduct } from '../types';
import { ImageSlot } from './ImageSlot';

export interface FoodCardProps {
  product: FoodProduct;
  onAdd: (product: FoodProduct) => void;
}

/** Tarjeta de producto (food-product-card) con "Añadir al carrito". */
export function FoodCard({ product, onAdd }: FoodCardProps) {
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (!added) return;
    const timer = setTimeout(() => setAdded(false), 1000);
    return () => clearTimeout(timer);
  }, [added]);

  return (
    <article className="food-product-card" aria-label={product.name}>
      <div className="food-img-col">
        <ImageSlot className="food-thumb-slot" src={product.image} alt={product.name} />
        <div className="food-rating-row">
          {product.rating.toFixed(1).replace('.', ',')} <span>★★★★★</span>
        </div>
      </div>
      <div className="food-desc-col">{product.description}</div>
      <div className="food-actions-col">
        <div className="food-price-pill">{Money.format(product.price)}</div>
        <button
          type="button"
          className="btn-add-cart"
          onClick={() => {
            onAdd(product);
            setAdded(true);
          }}
        >
          {added ? '✓ Añadido' : 'Añadir al carrito'}
        </button>
      </div>
    </article>
  );
}
