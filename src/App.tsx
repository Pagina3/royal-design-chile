import React, { useEffect, useRef, useState } from 'react';
import { CartProvider } from './context/CartContext';
import { SofaProduct } from './data/products';
import { BrumaHeader } from './components/BrumaHeader';
import { BrumaCarousel } from './components/BrumaCarousel';
import { BrumaCompanionMenu } from './components/BrumaCompanionMenu';
import { BrumaCustomSection } from './components/BrumaCustomSection';
import { BrumaVisitFooter } from './components/BrumaVisitFooter';
import { BrumaProductDrawer } from './components/BrumaProductDrawer';
import { BrumaCartDrawer } from './components/BrumaCartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { WhatsAppFloatingButton } from './components/WhatsAppFloatingButton';

export const App: React.FC = () => {
  const [activeDrawer, setActiveDrawer] = useState<{
    product: SofaProduct;
    viewMode: 'photo' | '3d';
  } | null>(null);

  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [externalOrderId, setExternalOrderId] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string>('');
  const [toastVisible, setToastVisible] = useState(false);
  const [bagBumping, setBagBumping] = useState(false);

  const bagRef = useRef<HTMLButtonElement | null>(null);
  const toastTimerRef = useRef<number>(0);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const orderIdParam = params.get('orderId');
    const tbkStatus = params.get('webpay_status');
    const mpStatus = params.get('mp_status');
    if (orderIdParam && (tbkStatus || mpStatus)) {
      setExternalOrderId(orderIdParam);
      setIsCheckoutOpen(true);
    }
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const handleFlyArrive = (message: string) => {
    setBagBumping(false);
    requestAnimationFrame(() => setBagBumping(true));
    window.setTimeout(() => setBagBumping(false), 500);

    setToastMsg(message);
    setToastVisible(true);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastVisible(false), 2600);
  };

  return (
    <CartProvider>
      <BrumaHeader bagRef={bagRef} bagBumping={bagBumping} />

      <main>
        <BrumaCarousel
          onSelectProduct={(product, viewMode = 'photo') =>
            setActiveDrawer({ product, viewMode })
          }
        />
        <BrumaCompanionMenu
          onSelectProduct={(product, viewMode = 'photo') =>
            setActiveDrawer({ product, viewMode })
          }
        />
        <BrumaCustomSection />
        <BrumaVisitFooter />
      </main>

      <WhatsAppFloatingButton />

      <BrumaProductDrawer
        product={activeDrawer?.product || null}
        initialViewMode={activeDrawer?.viewMode || 'photo'}
        onClose={() => setActiveDrawer(null)}
        bagRef={bagRef}
        onFlyArrive={handleFlyArrive}
      />

      <BrumaCartDrawer
        onProceedToCheckout={() => {
          setExternalOrderId(null);
          setIsCheckoutOpen(true);
        }}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        externalOrderId={externalOrderId}
        onClose={() => {
          setIsCheckoutOpen(false);
          setExternalOrderId(null);
        }}
      />

      <div
        id="toast"
        className={`toast ${toastVisible ? 'show' : ''}`}
        role="status"
        aria-live="polite"
      >
        {toastMsg}
      </div>
    </CartProvider>
  );
};

export default App;
