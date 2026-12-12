import React from 'react';
import { ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';

interface BrumaHeaderProps {
  bagRef: React.RefObject<HTMLButtonElement | null>;
  bagBumping: boolean;
}

export const BrumaHeader: React.FC<BrumaHeaderProps> = ({ bagRef, bagBumping }) => {
  const { itemCount, openDrawer } = useCart();

  return (
    <header className="header">
      <a className="brand" href="#coleccion" aria-label="Royal Design Chile, inicio">
        <i>royal</i>
        <span>DESIGN CHILE</span>
        <small>VITACURA · SANTIAGO</small>
      </a>

      <nav aria-label="Principal">
        <a href="#coleccion">COLECCIÓN</a>
        <a href="#complementos">POLTRONAS</a>
        <a href="#a-la-medida">A LA MEDIDA</a>
        <a href="#visitanos">SHOWROOM</a>
      </nav>

      <div className="header-end">
        <span className="status">
          <b />
          SHOWROOM ABIERTO · A MEDIDA
        </span>

        <button
          ref={bagRef}
          id="bag"
          type="button"
          className={`bag ${bagBumping ? 'bump' : ''}`}
          onClick={openDrawer}
          aria-label={`Abrir bolsa, ${itemCount} productos`}
        >
          <ShoppingBag size={14} strokeWidth={1.9} />
          <span id="bag-count">{itemCount}</span>
        </button>
      </div>
    </header>
  );
};
