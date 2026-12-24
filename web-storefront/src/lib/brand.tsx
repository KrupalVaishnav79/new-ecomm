import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import api from '@/lib/api';
import { getImageUrl } from '@/lib/utils';

export type BrandState = {
  brandName: string;
  brandTagline: string;
  brandLogo: string;
};

type BrandCtx = BrandState & {
  brandInitial: string;
  resolvedLogo: string;
  setBrandLocal: (next: Partial<BrandState>) => void;
  refreshBrand: () => Promise<void>;
};

const STORAGE_KEY = 'primex_brand_v1';

const DEFAULT_BRAND: BrandState = {
  brandName: 'PrimeX PC',
  brandTagline: 'Custom Rig Studio',
  brandLogo: '/primex-logo.jpeg',
};

const Ctx = createContext<BrandCtx>({
  ...DEFAULT_BRAND,
  brandInitial: 'P',
  resolvedLogo: '/primex-logo.jpeg',
  setBrandLocal: () => {},
  refreshBrand: async () => {},
});

export function BrandProvider({ children }: { children: ReactNode }) {
  const [brand, setBrand] = useState<BrandState>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<BrandState>;
        return {
          brandName: parsed.brandName || DEFAULT_BRAND.brandName,
          brandTagline: parsed.brandTagline || DEFAULT_BRAND.brandTagline,
          brandLogo: parsed.brandLogo || DEFAULT_BRAND.brandLogo,
        };
      }
    } catch {
      // ignore
    }
    return DEFAULT_BRAND;
  });

  const applyBrand = useCallback((next: BrandState) => {
    setBrand(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    if (next.brandName) {
      document.title = `${next.brandName} — Custom PC Builder & Gaming Components`;
    }
  }, []);

  const refreshBrand = useCallback(async () => {
    try {
      const { data } = await api.get('/settings/public/store-info');
      if (data) {
        applyBrand({
          brandName: String(data.brand_name || data.store_name || DEFAULT_BRAND.brandName),
          brandTagline: String(data.brand_tagline || DEFAULT_BRAND.brandTagline),
          brandLogo: String(data.brand_logo || DEFAULT_BRAND.brandLogo),
        });
      }
    } catch {
      // keep cached/default
    }
  }, [applyBrand]);

  useEffect(() => {
    refreshBrand();
  }, [refreshBrand]);

  const setBrandLocal = useCallback(
    (partial: Partial<BrandState>) => {
      applyBrand({ ...brand, ...partial });
    },
    [brand, applyBrand]
  );

  const resolvedLogo =
    brand.brandLogo && brand.brandLogo.startsWith('/uploads/')
      ? getImageUrl(brand.brandLogo)
      : brand.brandLogo || '/primex-logo.jpeg';

  const brandInitial = (brand.brandName.trim().charAt(0) || 'P').toUpperCase();

  return (
    <Ctx.Provider
      value={{
        ...brand,
        brandInitial,
        resolvedLogo,
        setBrandLocal,
        refreshBrand,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useBrand() {
  return useContext(Ctx);
}
