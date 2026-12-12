import React, { useEffect, useState } from 'react';
import { CartProvider } from './context/CartContext';
import { SofaProduct } from './data/products';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { CatalogSection } from './components/CatalogSection';
import { CustomOrderSection } from './components/CustomOrderSection';
import { CraftsmanshipSection } from './components/CraftsmanshipSection';
import { PaymentMethodsSection } from './components/PaymentMethodsSection';
import { ProductModal } from './components/ProductModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { Footer } from './components/Footer';
import { WhatsAppFloatingButton } from './components/WhatsAppFloatingButton';

export const App: React.FC = () => {
  const [activeProduct, setActiveProduct] = useState<{
    product: SofaProduct;
    colorId?: string;
    viewMode?: 'photo' | '3d';
  } | null>(null);

  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [externalOrderId, setExternalOrderId] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const orderIdParam = params.get('orderId');
    const tbkStatus = params.get('webpay_status');
    const mpStatus = params.get('mp_status');
    if (orderIdParam && (tbkStatus || mpStatus)) {
      setExternalOrderId(orderIdParam);
      setIsCheckoutOpen(true);
    }
  }, []);

  return (
    <CartProvider>
      <Navbar />

      <main>
        <Hero />
        <CatalogSection
          onSelectProduct={(product, colorId, viewMode) =>
            setActiveProduct({ product, colorId, viewMode })
          }
        />
        <CustomOrderSection />
        <CraftsmanshipSection />
        <PaymentMethodsSection />
      </main>

      <Footer />
      <WhatsAppFloatingButton />

      <ProductModal
        product={activeProduct?.product || null}
        initialColorId={activeProduct?.colorId}
        initialViewMode={activeProduct?.viewMode || 'photo'}
        onClose={() => setActiveProduct(null)}
      />

      <CartDrawer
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
    </CartProvider>
  );
};

export default App;
