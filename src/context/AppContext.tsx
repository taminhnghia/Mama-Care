import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut as firebaseSignOut } from 'firebase/auth';
import type {
  AcademyArticle,
  AuthUser,
  BrandSettings,
  FeatureFlags,
  Language,
  OrderRecord,
  Product,
} from '../types/domain';
import {
  DEFAULT_BRAND_SETTINGS,
  DEFAULT_FEATURE_FLAGS,
  DEMO_ARTICLES,
  DEMO_PRODUCTS,
} from '../data/seedData';
import {
  auth,
  googleProvider,
  testConnection,
  updateMemberMarketingConsent,
  upsertGoogleMemberProfile,
} from '../lib/firebase';
import { parseJsonSafe } from '../lib/api';

export interface CartItem {
  productId: string;
  variantId: string;
  quantity: number;
  giftMessage?: string;
}

export interface ToastItem {
  id: string;
  message: string;
  tone: 'info' | 'success' | 'error';
}

export interface JourneySessionState {
  stage: 'pre-pregnancy' | 'pregnancy' | 'postpartum' | '';
  lmpDate: string;
  cycleLength: number;
  familySharingConsent: boolean;
  waterGlasses: number;
  waterGoal: number;
  sleepHours: number;
  journals: Array<{ id: string; date: string; note: string; type: 'mom' | 'nutrition' | 'doctor' }>;
  reminders: Array<{ id: string; title: string; date: string; done: boolean }>;
  checklist: Record<string, boolean>;
}

interface AppContextValue {
  path: string;
  navigate: (to: string) => void;
  lang: Language;
  setLang: (l: Language) => void;
  dark: boolean;
  toggleDark: () => void;
  brandSettings: BrandSettings;
  setBrandSettings: (s: BrandSettings) => void;
  featureFlags: FeatureFlags;
  setFeatureFlags: (f: FeatureFlags) => void;
  products: Product[];
  articles: AcademyArticle[];
  aiConfigured: boolean;
  adminClaimed: boolean;
  setAdminClaimed: (v: boolean) => void;
  authReady: boolean;
  googleAuthBusy: boolean;
  user: AuthUser | null;
  token: string | null;
  setSession: (token: string | null, user: AuthUser | null) => void;
  signInWithGoogle: () => Promise<boolean>;
  signOutAll: () => Promise<void>;
  setMarketingConsent: (consent: boolean) => Promise<void>;
  cart: CartItem[];
  cartCount: number;
  addToCart: (productId: string, variantId: string, quantity?: number, giftMessage?: string) => void;
  updateCartQty: (productId: string, variantId: string, quantity: number) => void;
  removeFromCart: (productId: string, variantId: string) => void;
  clearCart: () => void;
  cartDrawerOpen: boolean;
  setCartDrawerOpen: (v: boolean) => void;
  refreshCatalog: (force?: boolean) => Promise<void>;
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  lastOrder: OrderRecord | null;
  setLastOrder: (order: OrderRecord | null) => void;
  journey: JourneySessionState;
  setJourney: React.Dispatch<React.SetStateAction<JourneySessionState>>;
  toasts: ToastItem[];
  notify: (message: string, tone?: ToastItem['tone']) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const initialJourney: JourneySessionState = {
  stage: '',
  lmpDate: '',
  cycleLength: 28,
  familySharingConsent: false,
  waterGlasses: 4,
  waterGoal: 8,
  sleepHours: 7,
  journals: [],
  reminders: [],
  checklist: {
    'bag-id': false,
    'bag-records': false,
    'bag-mom-clothes': false,
    'bag-baby-clothes': false,
    'bag-blanket': false,
  },
};

const COMPANY_ID = 'company-quochung-mamacare';

function formatGoogleAuthError(err: unknown): string {
  const code = (err as { code?: string })?.code || '';
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
    return 'Bạn đã đóng cửa sổ đăng nhập Google.';
  }
  if (code === 'auth/popup-blocked') {
    return 'Trình duyệt đang chặn cửa sổ bật lên. Vui lòng cho phép popup rồi thử lại.';
  }
  if (code === 'auth/unauthorized-domain') {
    return 'Tên miền này chưa được thêm vào Authorized Domains trong Firebase Console.';
  }
  if (code === 'auth/network-request-failed') {
    return 'Kết nối mạng không ổn định. Vui lòng thử lại.';
  }
  return err instanceof Error ? err.message : 'Chưa thể đăng nhập bằng Google.';
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [path, setPath] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname || '/' : '/'
  );
  const [lang, setLangState] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem('mc360_lang');
      return saved === 'en' ? 'en' : 'vi';
    } catch {
      return 'vi';
    }
  });
  const [dark, setDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem('mc360_theme') === 'dark';
    } catch {
      return false;
    }
  });
  const [brandSettings, setBrandSettings] = useState<BrandSettings>(DEFAULT_BRAND_SETTINGS);
  const [featureFlags, setFeatureFlags] = useState<FeatureFlags>(DEFAULT_FEATURE_FLAGS);
  const [products, setProducts] = useState<Product[]>(DEMO_PRODUCTS);
  const [articles, setArticles] = useState<AcademyArticle[]>(DEMO_ARTICLES);
  const [aiConfigured, setAiConfigured] = useState(true);
  const [adminClaimed, setAdminClaimed] = useState(false);

  // Auth token & sensitive journey state stay strictly in JS memory (never localStorage)
  const [token, setToken] = useState<string | null>(null);
  const tokenRef = useRef<string | null>(null);
  tokenRef.current = token;

  const [user, setUser] = useState<AuthUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [googleAuthBusy, setGoogleAuthBusy] = useState(false);
  const [journey, setJourney] = useState<JourneySessionState>(initialJourney);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem('mc360_cart');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [wishlist, setWishlist] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('mc360_wishlist');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [lastOrder, setLastOrder] = useState<OrderRecord | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    const onPop = () => setPath(window.location.pathname || '/');
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    try {
      localStorage.setItem('mc360_theme', dark ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [dark]);

  useEffect(() => {
    try {
      localStorage.setItem('mc360_cart', JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem('mc360_wishlist', JSON.stringify(wishlist));
    } catch {
      // ignore
    }
  }, [wishlist]);

  const lastRefreshRef = useRef(0);
  const refreshCatalog = useCallback(async (force = false) => {
    const now = Date.now();
    if (!force && now - lastRefreshRef.current < 15_000) return;
    lastRefreshRef.current = now;
    try {
      const fetchInit: RequestInit = {
        cache: 'no-store',
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          Pragma: 'no-cache',
        },
      };
      const [boot, prod, art] = await Promise.all([
        fetch(`/api/bootstrap?_t=${now}`, fetchInit).then((r) => (r.ok ? parseJsonSafe<any>(r) : null)),
        fetch(`/api/products?_t=${now}`, fetchInit).then((r) => (r.ok ? parseJsonSafe<any>(r) : null)),
        fetch(`/api/articles?_t=${now}`, fetchInit).then((r) => (r.ok ? parseJsonSafe<any>(r) : null)),
      ]);
      if (boot) {
        if (boot.brandSettings) setBrandSettings(boot.brandSettings);
        if (boot.featureFlags) setFeatureFlags(boot.featureFlags);
        setAiConfigured(Boolean(boot.aiConfigured));
        setAdminClaimed(Boolean(boot.adminClaimed));
      }
      if (prod?.items?.length) setProducts(prod.items);
      if (art?.items?.length) setArticles(art.items);
    } catch {
      // Offline / preview fallback keeps bundled demo catalog active
    }
  }, []);

  useEffect(() => {
    refreshCatalog(true);
    const onResume = () => {
      if (document.visibilityState === 'visible') {
        refreshCatalog(false);
        window.dispatchEvent(new Event('mc360:check-update'));
      }
    };
    const onFocus = () => {
      refreshCatalog(false);
      window.dispatchEvent(new Event('mc360:check-update'));
    };
    document.addEventListener('visibilitychange', onResume);
    window.addEventListener('focus', onFocus);
    return () => {
      document.removeEventListener('visibilitychange', onResume);
      window.removeEventListener('focus', onFocus);
    };
  }, [refreshCatalog]);

  // Firebase startup connection check + Auth readiness subscription
  useEffect(() => {
    testConnection();
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser && !tokenRef.current) {
        try {
          const synced = await upsertGoogleMemberProfile(fbUser);
          setUser({
            id: synced.uid,
            uid: synced.uid,
            tenantId: synced.tenantId,
            companyId: COMPANY_ID,
            displayName: synced.displayName,
            email: synced.email,
            photoURL: synced.photoURL,
            roles: ['registered_customer'],
            membershipTier: synced.membershipTier,
            pointsBalance: synced.pointsBalance,
            authProvider: 'google',
            marketingConsent: synced.marketingConsent,
          });
        } catch (err) {
          console.error('Failed to sync Google member profile:', err);
          setUser({
            id: fbUser.uid,
            uid: fbUser.uid,
            tenantId: 'tenant-quochung-mamacare',
            companyId: COMPANY_ID,
            displayName: fbUser.displayName || fbUser.email?.split('@')[0] || 'Thành viên',
            email: fbUser.email || '',
            photoURL: fbUser.photoURL || undefined,
            roles: ['registered_customer'],
            membershipTier: 'Mama Bronze',
            pointsBalance: 0,
            authProvider: 'google',
            marketingConsent: false,
          });
        }
      } else if (!fbUser && !tokenRef.current) {
        setUser((prev) => (prev?.authProvider === 'google' ? null : prev));
      }
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  const navigate = useCallback((to: string) => {
    const clean = to.startsWith('/') ? to : `/${to}`;
    const alreadyHere = typeof window !== 'undefined' && window.location.pathname === clean;
    if (typeof window !== 'undefined' && !alreadyHere) {
      window.history.pushState({}, '', clean);
    }
    setPath(clean);
    if (clean === '/') {
      refreshCatalog(true);
      window.dispatchEvent(new Event('mc360:check-update'));
    }
    window.scrollTo({ top: 0, behavior: alreadyHere ? 'smooth' : 'auto' });
  }, [refreshCatalog]);

  const setLang = useCallback((l: Language) => {
    setLangState(l);
    try {
      localStorage.setItem('mc360_lang', l);
    } catch {
      // ignore
    }
  }, []);

  const notify = useCallback((message: string, tone: ToastItem['tone'] = 'info') => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const setSession = useCallback((t: string | null, u: AuthUser | null) => {
    setToken(t);
    setUser(u ? { ...u, authProvider: u.authProvider || 'demo' } : null);
  }, []);

  const signInWithGoogle = useCallback(async (): Promise<boolean> => {
    setGoogleAuthBusy(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const synced = await upsertGoogleMemberProfile(cred.user);
      setToken(null);
      setUser({
        id: synced.uid,
        uid: synced.uid,
        tenantId: synced.tenantId,
        companyId: COMPANY_ID,
        displayName: synced.displayName,
        email: synced.email,
        photoURL: synced.photoURL,
        roles: ['registered_customer'],
        membershipTier: synced.membershipTier,
        pointsBalance: synced.pointsBalance,
        authProvider: 'google',
        marketingConsent: synced.marketingConsent,
      });
      notify(
        lang === 'vi'
          ? `Chào mừng ${synced.displayName} đã đồng hành cùng Mama Care!`
          : `Welcome ${synced.displayName}!`,
        'success'
      );
      return true;
    } catch (err) {
      notify(formatGoogleAuthError(err), 'error');
      return false;
    } finally {
      setGoogleAuthBusy(false);
    }
  }, [lang, notify]);

  const signOutAll = useCallback(async () => {
    try {
      if (auth.currentUser) {
        await firebaseSignOut(auth);
      }
    } catch (err) {
      console.error('Firebase signOut error:', err);
    } finally {
      setToken(null);
      setUser(null);
      notify(lang === 'vi' ? 'Đã đăng xuất khỏi tài khoản' : 'Signed out', 'info');
    }
  }, [lang, notify]);

  const setMarketingConsent = useCallback(
    async (consent: boolean) => {
      if (!user || user.authProvider !== 'google' || !user.uid) {
        notify('Tùy chọn này chỉ đồng bộ đám mây với tài khoản Google.', 'info');
        return;
      }
      await updateMemberMarketingConsent(user.uid, consent);
      setUser((prev) => (prev ? { ...prev, marketingConsent: consent } : prev));
      notify(
        consent
          ? 'Đã bật nhận bản tin kiến thức qua email.'
          : 'Đã tắt nhận bản tin tiếp thị qua email.',
        'success'
      );
    },
    [notify, user]
  );

  const addToCart = useCallback(
    (productId: string, variantId: string, quantity = 1, giftMessage?: string) => {
      setCart((prev) => {
        const idx = prev.findIndex((x) => x.productId === productId && x.variantId === variantId);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = { ...next[idx], quantity: next[idx].quantity + quantity, giftMessage: giftMessage ?? next[idx].giftMessage };
          return next;
        }
        return [...prev, { productId, variantId, quantity, giftMessage }];
      });
      notify(lang === 'vi' ? 'Đã thêm sản phẩm vào giỏ hàng' : 'Added to shopping bag', 'success');
    },
    [lang, notify]
  );

  const updateCartQty = useCallback((productId: string, variantId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((x) => !(x.productId === productId && x.variantId === variantId)));
      return;
    }
    setCart((prev) =>
      prev.map((x) => (x.productId === productId && x.variantId === variantId ? { ...x, quantity } : x))
    );
  }, []);

  const removeFromCart = useCallback((productId: string, variantId: string) => {
    setCart((prev) => prev.filter((x) => !(x.productId === productId && x.variantId === variantId)));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const toggleWishlist = useCallback(
    (productId: string) => {
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        notify(
          exists
            ? lang === 'vi'
              ? 'Đã bỏ khỏi danh sách yêu thích'
              : 'Removed from saved list'
            : lang === 'vi'
              ? 'Đã lưu vào danh sách yêu thích'
              : 'Saved to favorites',
          'info'
        );
        return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      });
    },
    [lang, notify]
  );

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <AppContext.Provider
      value={{
        path,
        navigate,
        lang,
        setLang,
        dark,
        toggleDark: () => setDark((d) => !d),
        brandSettings,
        setBrandSettings,
        featureFlags,
        setFeatureFlags,
        products,
        articles,
        aiConfigured,
        adminClaimed,
        setAdminClaimed,
        authReady,
        googleAuthBusy,
        user,
        token,
        setSession,
        signInWithGoogle,
        signOutAll,
        setMarketingConsent,
        cart,
        cartCount,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        cartDrawerOpen,
        setCartDrawerOpen,
        refreshCatalog,
        wishlist,
        toggleWishlist,
        lastOrder,
        setLastOrder,
        journey,
        setJourney,
        toasts,
        notify,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
