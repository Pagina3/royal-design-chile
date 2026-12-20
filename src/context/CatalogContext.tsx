import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { PRODUCTS, SofaProduct } from '../data/products';
import { formatCLP } from '../config/store';
import { fetchCatalogOverrides, ProductOverride } from '../services/adminApi';

export interface ManagedSofaProduct extends SofaProduct {
  hidden?: boolean;
  hasOverride?: boolean;
  rawOverride?: ProductOverride;
}

interface CatalogContextValue {
  products: ManagedSofaProduct[];
  allProducts: ManagedSofaProduct[];
  overrides: Record<string, ProductOverride>;
  overridesUpdatedAt: string | null;
  isLoading: boolean;
  refreshCatalog: () => Promise<void>;
  applyLocalOverrides: (nextOverrides: Record<string, ProductOverride>, updatedAt?: string | null) => void;
}

const CatalogContext = createContext<CatalogContextValue | null>(null);

function updatePriceInLabel(label: string, price: number): string {
  const formatted = formatCLP(price);
  if (/\$[\d.]+/.test(label)) {
    return label.replace(/\$[\d.]+/, formatted);
  }
  return label;
}

function applyOverrideToProduct(
  base: SofaProduct,
  ov?: ProductOverride
): ManagedSofaProduct {
  if (!ov) return { ...base, hidden: false, hasOverride: false };

  const basePrice = typeof ov.basePrice === 'number' && ov.basePrice >= 0 ? ov.basePrice : base.basePrice;
  const priceOnRequest =
    typeof ov.priceOnRequest === 'boolean' ? ov.priceOnRequest : base.priceOnRequest;
  const compareAtPrice =
    typeof ov.compareAtPrice === 'number' && ov.compareAtPrice > 0
      ? ov.compareAtPrice
      : ov.basePrice !== undefined
      ? undefined
      : base.compareAtPrice;
  const image = ov.image || base.image;

  const colors = base.colors.map((c, idx) => {
    const colorOv = ov.colorImages?.[c.id];
    if (colorOv) return { ...c, image: colorOv };
    if (idx === 0 && ov.image && base.colors.length === 1) {
      return { ...c, image: ov.image };
    }
    return c;
  });

  const sizePrices = ov.sizePrices || {};
  const sizes = base.sizes.map((s) => {
    if (base.sizes.length === 1) {
      return {
        ...s,
        priceDelta: 0,
        label: updatePriceInLabel(s.label, basePrice),
      };
    }
    const overrideTotal = sizePrices[s.id];
    if (typeof overrideTotal === 'number' && overrideTotal >= 0) {
      return {
        ...s,
        priceDelta: overrideTotal - basePrice,
        label: updatePriceInLabel(s.label, overrideTotal),
      };
    }
    if (typeof ov.basePrice === 'number') {
      const shiftedTotal = basePrice + s.priceDelta;
      return {
        ...s,
        label: updatePriceInLabel(s.label, shiftedTotal),
      };
    }
    return s;
  });

  return {
    ...base,
    basePrice,
    compareAtPrice,
    priceOnRequest,
    image,
    colors,
    sizes,
    hidden: Boolean(ov.hidden),
    hasOverride: true,
    rawOverride: ov,
  };
}

export const CatalogProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [overrides, setOverrides] = useState<Record<string, ProductOverride>>({});
  const [overridesUpdatedAt, setOverridesUpdatedAt] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshCatalog = useCallback(async () => {
    setIsLoading(true);
    try {
      const payload = await fetchCatalogOverrides();
      setOverrides(payload.products || {});
      setOverridesUpdatedAt(payload.updatedAt || null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const applyLocalOverrides = useCallback(
    (nextOverrides: Record<string, ProductOverride>, updatedAt?: string | null) => {
      setOverrides(nextOverrides || {});
      if (updatedAt !== undefined) setOverridesUpdatedAt(updatedAt);
    },
    []
  );

  useEffect(() => {
    refreshCatalog();
  }, [refreshCatalog]);

  const allProducts = useMemo(
    () => PRODUCTS.map((p) => applyOverrideToProduct(p, overrides[p.id])),
    [overrides]
  );

  const products = useMemo(
    () => allProducts.filter((p) => !p.hidden),
    [allProducts]
  );

  const value = useMemo<CatalogContextValue>(
    () => ({
      products,
      allProducts,
      overrides,
      overridesUpdatedAt,
      isLoading,
      refreshCatalog,
      applyLocalOverrides,
    }),
    [products, allProducts, overrides, overridesUpdatedAt, isLoading, refreshCatalog, applyLocalOverrides]
  );

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
};

export function useCatalog(): CatalogContextValue {
  const ctx = useContext(CatalogContext);
  if (!ctx) {
    throw new Error('useCatalog must be used inside CatalogProvider');
  }
  return ctx;
}
