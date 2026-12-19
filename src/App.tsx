import React, { useEffect, useRef, useState } from 'react';
import { CartProvider } from './context/CartContext';
import { CatalogProvider, useCatalog } from './context/CatalogContext';
import { ProductCategory, SofaProduct } from './data/products';
import { BrumaHeader } from './components/BrumaHeader';
import { IntroVideoHero } from './components/IntroVideoHero';
import { BrumaCarousel } from './components/BrumaCarousel';
import { BrumaCompanionMenu } from './components/BrumaCompanionMenu';
import { BrumaCustomSection } from './components/BrumaCustomSection';
import { BrumaVisitFooter } from './components/BrumaVisitFooter';
import { BrumaProductDrawer } from './components/BrumaProductDrawer';
import { BrumaCartDrawer } from './components/BrumaCartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { WhatsAppFloatingButton } from './components/WhatsAppFloatingButton';
import { SuperAdminPanel } from './components/SuperAdminPanel';

function checkIsAdminRoute(): boolean {
  if (typeof window === 'undefined') return false;
  const path = window.location.pathname.replace(/\/+$/, '');
  const hash = window.location.hash.toLowerCase();
  const params = new URLSearchParams(window.location.search);
  return path.endsWith('/admin') || hash === '#admin' || hash.startsWith('#admin/') || params.get('admin') === '1';
}

const StorefrontApp: React.FC = () => {
  const { products } = useCatalog();
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(() => checkIsAdminRoute());
  const [selectedCategory, setSelectedCategory] = useState<'Todos' | ProductCategory>('Todos');
  const [activeProductId, setActiveProductId] = useState<string | null>(null);
  const activeProduct: SofaProduct | null = activeProductId
    ? products.find((p) => p.id === activeProductId) || null
    : null;

  useEffect(() => {
    const syncRoute = () => setIsAdminRoute(checkIsAdminRoute());
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    return () => {
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
    };
  }, []);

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

    const revealEls = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let observer: IntersectionObserver | null = null;

    if (prefersReduced || !('IntersectionObserver' in window)) {
      revealEls.forEach((el) => el.classList.add('is-visible'));
    } else {
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer?.unobserve(entry.target);
            }
          });
        },
        { threshold: 0, rootMargin: '0px 0px -24px 0px' }
      );
      revealEls.forEach((el) => observer?.observe(el));
    }

    return () => {
      observer?.disconnect();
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

  if (isAdminRoute) {
    return (
      <SuperAdminPanel
        onExit={() => {
          const cleanPath = window.location.pathname.replace(/\/admin\/?$/, '/') || '/';
          window.history.pushState({}, '', cleanPath);
          setIsAdminRoute(false);
        }}
      />
    );
  }

  return (
    <CartProvider>
      <BrumaHeader bagRef={bagRef} bagBumping={bagBumping} />

      <main>
        <IntroVideoHero />
        <BrumaCarousel
          onSelectProduct={(product) => setActiveProductId(product.id)}
          onSelectCategory={(cat) => {
            setSelectedCategory(cat);
            const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            document
              .getElementById('catalogo')
              ?.scrollIntoView({ behavior: reduce ? 'instant' : 'smooth' });
          }}
        />
        <BrumaCompanionMenu
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          onSelectProduct={(product) => setActiveProductId(product.id)}
        />
        <BrumaCustomSection />
        <BrumaVisitFooter />
      </main>

      <WhatsAppFloatingButton />

      <BrumaProductDrawer
        product={activeProduct}
        onClose={() => setActiveProductId(null)}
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

export const App: React.FC = () => (
  <CatalogProvider>
    <StorefrontApp />
  </CatalogProvider>
);

export default App;
