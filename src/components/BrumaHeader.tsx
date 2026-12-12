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
      <a className="brand" href="#proceso" aria-label="Maestri Vodnizza, inicio">
        <i>maestri</i>
        <span>VODNIZZA</span>
        <small>LA SERENA · COQUIMBO</small>
      </a>

      <nav aria-label="Principal">
        <a href="#proceso">PROCESO</a>
        <a href="#catalogo">CATÁLOGO</a>
        <a href="#a-la-medida">A LA MEDIDA</a>
        <a href="#visitanos">SUCURSALES</a>
      </nav>

      <div className="header-end">
        <span className="status">
          <b />
          2 SUCURSALES · LA SERENA &amp; COQUIMBO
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
