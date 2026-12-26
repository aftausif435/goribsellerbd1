import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { Heart, Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { AdminAuthGate } from './components/AdminAuthGate';
import { AdminPanel } from './components/AdminPanel';
import { CartDrawer } from './components/CartDrawer';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ProductCard } from './components/ProductCard';
import { ProductModal } from './components/ProductModal';
import { StorySection } from './components/StorySection';
import { isSafeImageUrl } from './components/SmartImage';
import {
  DEFAULT_SETTINGS,
  INITIAL_PRODUCTS,
  PRODUCT_CATEGORIES,
  toStoredImageKey,
} from './data/seed';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  isOwnerAdminUser,
  OperationType,
} from './firebase';
import {
  CartItem,
  Order,
  OrderCustomer,
  OrderStatus,
  PaymentMethod,
  Product,
  SortOption,
  StoreSettings,
} from './types/store';
import { readStorage, writeStorage } from './utils/format';

const STORAGE_KEYS = {
  cart: 'kanso_cart_v1',
  saved: 'kanso_saved_v1',
};

type AppView = 'storefront' | 'admin';

function readViewFromUrl(): AppView {
  if (typeof window === 'undefined') return 'storefront';
  const hash = window.location.hash.toLowerCase();
  const path = window.location.pathname.toLowerCase();
  return hash === '#admin' || hash === '#/admin' || path === '/admin'
    ? 'admin'
    : 'storefront';
}

function serializeProduct(product: Product) {
  const payload: Record<string, unknown> = {
    sku: product.sku.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 64) || 'KG-ITEM',
    name: product.name.trim().slice(0, 140),
    category: (product.category || 'General').trim().slice(0, 60),
    status: product.status === 'draft' ? 'draft' : 'published',
    price: Number.isFinite(product.price) ? Math.max(0, product.price) : 0,
    stock: Number.isFinite(product.stock) ? Math.max(0, Math.round(product.stock)) : 0,
    shortDescription: (product.shortDescription || '').trim().slice(0, 240),
    description: (product.description || '').trim().slice(0, 2000),
    image: (() => {
      const stored = toStoredImageKey(product.image || '').slice(0, 540000);
      return stored && isSafeImageUrl(stored) ? stored : '';
    })(),
    variants: (product.variants || []).slice(0, 20).map((v) => String(v).slice(0, 60)),
    specs: (product.specs || [])
      .slice(0, 20)
      .map((s) => ({
        label: String(s.label || '').slice(0, 60),
        value: String(s.value || '').slice(0, 160),
      })),
    featured: Boolean(product.featured ?? true),
    updatedAt: serverTimestamp(),
  };
  if (typeof product.compareAtPrice === 'number' && product.compareAtPrice > 0) {
    payload.compareAtPrice = product.compareAtPrice;
  }
  if (product.badge && product.badge.trim()) {
    payload.badge = product.badge.trim().slice(0, 40);
  }
  return payload;
}

function serializeSettings(next: StoreSettings) {
  return {
    storeName: (next.storeName || 'GoribSellersBD').trim().slice(0, 80),
    currencySymbol: (next.currencySymbol || '৳').trim().slice(0, 8),
    freeShippingThreshold: Math.max(0, Number(next.freeShippingThreshold) || 0),
    flatShippingFee: Math.max(0, Number(next.flatShippingFee) || 0),
    contactEmail: (next.contactEmail || '').trim().slice(0, 160),
    bannerText: (next.bannerText || '').trim().slice(0, 240),
    showBanner: Boolean(next.showBanner),
    categories: (next.categories && next.categories.length > 0
      ? next.categories
      : [...PRODUCT_CATEGORIES]
    )
      .slice(0, 30)
      .map((c) => c.trim().slice(0, 60))
      .filter(Boolean),
    heroEyebrow: (next.heroEyebrow ?? DEFAULT_SETTINGS.heroEyebrow ?? '').trim().slice(0, 120),
    heroTitle: (next.heroTitle ?? DEFAULT_SETTINGS.heroTitle ?? '').trim().slice(0, 160),
    heroSubtitle: (next.heroSubtitle ?? DEFAULT_SETTINGS.heroSubtitle ?? '').trim().slice(0, 420),
    heroButtonText: (next.heroButtonText ?? DEFAULT_SETTINGS.heroButtonText ?? '').trim().slice(0, 48),
    collectionTitle: (next.collectionTitle ?? DEFAULT_SETTINGS.collectionTitle ?? '').trim().slice(0, 80),
    storyTitle: (next.storyTitle ?? DEFAULT_SETTINGS.storyTitle ?? '').trim().slice(0, 160),
    storyBody: (next.storyBody ?? DEFAULT_SETTINGS.storyBody ?? '').trim().slice(0, 1000),
    updatedAt: serverTimestamp(),
  };
}

function toIsoDate(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (typeof value === 'string') return value;
  return new Date().toISOString();
}

export default function App() {
  const [view, setView] = useState<AppView>(readViewFromUrl);

  // Auth state
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  const isAdmin = isOwnerAdminUser(user);

  // Store state (synced with Firestore — never flashes sample/AI items on load)
  const [products, setProducts] = useState<Product[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [orders, setOrders] = useState<Order[]>([]);
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_SETTINGS);

  // Client-only cart & wishlist
  const [cart, setCart] = useState<CartItem[]>(() =>
    readStorage(STORAGE_KEYS.cart, [])
  );
  const [savedIds, setSavedIds] = useState<string[]>(() =>
    readStorage(STORAGE_KEYS.saved, [])
  );

  // Catalog view filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [showSavedOnly, setShowSavedOnly] = useState(false);

  // Overlays
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.cart, cart);
  }, [cart]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.saved, savedIds);
  }, [savedIds]);

  useEffect(() => {
    document.title =
      view === 'admin'
        ? `Admin — ${settings.storeName}`
        : `${settings.storeName} — Blox Fruits Shop, Gamepasses & Fast Trades`;
  }, [settings.storeName, view]);

  useEffect(() => {
    const syncViewFromUrl = () => setView(readViewFromUrl());
    window.addEventListener('hashchange', syncViewFromUrl);
    window.addEventListener('popstate', syncViewFromUrl);
    return () => {
      window.removeEventListener('hashchange', syncViewFromUrl);
      window.removeEventListener('popstate', syncViewFromUrl);
    };
  }, []);

  // Load public store settings once on boot
  useEffect(() => {
    let active = true;
    const loadSettings = async () => {
      try {
        const snap = await getDoc(doc(db, 'settings', 'store'));
        if (!active || !snap.exists()) return;
        const data = snap.data();
        setSettings({
          storeName: String(data.storeName || DEFAULT_SETTINGS.storeName),
          currencySymbol: String(
            data.currencySymbol || DEFAULT_SETTINGS.currencySymbol
          ),
          freeShippingThreshold: Number(
            data.freeShippingThreshold ?? DEFAULT_SETTINGS.freeShippingThreshold
          ),
          flatShippingFee: Number(
            data.flatShippingFee ?? DEFAULT_SETTINGS.flatShippingFee
          ),
          contactEmail: String(
            data.contactEmail || DEFAULT_SETTINGS.contactEmail
          ),
          bannerText: String(data.bannerText ?? DEFAULT_SETTINGS.bannerText),
          showBanner: Boolean(data.showBanner ?? true),
          categories: Array.isArray(data.categories) && data.categories.length > 0
            ? data.categories.map(String)
            : [...PRODUCT_CATEGORIES],
          heroEyebrow:
            typeof data.heroEyebrow === 'string'
              ? data.heroEyebrow
              : DEFAULT_SETTINGS.heroEyebrow,
          heroTitle:
            typeof data.heroTitle === 'string'
              ? data.heroTitle
              : DEFAULT_SETTINGS.heroTitle,
          heroSubtitle:
            typeof data.heroSubtitle === 'string'
              ? data.heroSubtitle
              : DEFAULT_SETTINGS.heroSubtitle,
          heroButtonText:
            typeof data.heroButtonText === 'string'
              ? data.heroButtonText
              : DEFAULT_SETTINGS.heroButtonText,
          collectionTitle:
            typeof data.collectionTitle === 'string'
              ? data.collectionTitle
              : DEFAULT_SETTINGS.collectionTitle,
          storyTitle:
            typeof data.storyTitle === 'string'
              ? data.storyTitle
              : DEFAULT_SETTINGS.storyTitle,
          storyBody:
            typeof data.storyBody === 'string'
              ? data.storyBody
              : DEFAULT_SETTINGS.storyBody,
        });
      } catch (error) {
        console.warn('Using default store settings:', error);
      }
    };
    void loadSettings();
    return () => {
      active = false;
    };
  }, []);

  // Sync products from Firestore (admin gets all incl. drafts; customers get published only)
  useEffect(() => {
    if (!authReady) return;
    const productsQuery = isAdmin
      ? query(collection(db, 'products'), limit(150))
      : query(
          collection(db, 'products'),
          where('status', '==', 'published'),
          limit(150)
        );

    const unsubscribe = onSnapshot(
      productsQuery,
      (snapshot) => {
        setCatalogLoading(false);
        if (snapshot.empty) {
          setProducts([]);
          return;
        }
        const list: Product[] = snapshot.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            sku: String(d.sku || docSnap.id),
            name: String(d.name || 'Untitled Product'),
            category: String(d.category || 'General'),
            status: d.status === 'draft' ? 'draft' : 'published',
            price: Number(d.price || 0),
            compareAtPrice:
              typeof d.compareAtPrice === 'number'
                ? d.compareAtPrice
                : undefined,
            stock: Number(d.stock || 0),
            badge: typeof d.badge === 'string' && d.badge ? d.badge : undefined,
            shortDescription: String(d.shortDescription || ''),
            description: String(d.description || ''),
            image: String(d.image || ''),
            variants: Array.isArray(d.variants)
              ? d.variants.map(String)
              : ['Standard'],
            specs: Array.isArray(d.specs)
              ? d.specs
                  .filter(
                    (s: unknown): s is { label: string; value: string } =>
                      typeof s === 'object' &&
                      s !== null &&
                      'label' in s &&
                      'value' in s
                  )
                  .map((s) => ({
                    label: String(s.label),
                    value: String(s.value),
                  }))
              : [],
            featured: Boolean(d.featured ?? true),
          };
        });
        setProducts(list);
      },
      (error) => {
        setCatalogLoading(false);
        if (isAdmin) {
          handleFirestoreError(error, OperationType.LIST, 'products');
        } else {
          console.warn('Could not load remote catalog:', error);
        }
      }
    );

    return unsubscribe;
  }, [authReady, isAdmin]);

  // Sync private customer orders ONLY when verified owner admin is signed in
  useEffect(() => {
    if (!authReady || !isAdmin) {
      setOrders([]);
      return;
    }

    const ordersQuery = query(collection(db, 'orders'), limit(150));
    const unsubscribe = onSnapshot(
      ordersQuery,
      (snapshot) => {
        const list: Order[] = snapshot.docs
          .map((docSnap) => {
            const d = docSnap.data();
            return {
              id: docSnap.id,
              createdAt: toIsoDate(d.createdAt),
              status:
                d.status === 'Shipped' || d.status === 'Delivered'
                  ? d.status
                  : 'Preparing',
              paymentMethod:
                d.paymentMethod === 'bank_transfer' ? 'bank_transfer' : 'cod',
              subtotal: Number(d.subtotal || 0),
              shipping: Number(d.shipping || 0),
              total: Number(d.total || 0),
              items: Array.isArray(d.items) ? d.items : [],
              customer: d.customer || {
                fullName: '',
                email: '',
                phone: '',
                address: '',
                city: '',
                postalCode: '',
              },
            } as Order;
          })
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        setOrders(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'orders');
      }
    );

    return unsubscribe;
  }, [authReady, isAdmin]);

  const navigateView = (next: AppView) => {
    setView(next);
    if (next === 'admin') {
      if (window.location.hash !== '#admin') {
        window.location.hash = 'admin';
      }
    } else {
      const nextPath =
        window.location.pathname.toLowerCase() === '/admin'
          ? '/'
          : window.location.pathname;
      window.history.replaceState(null, '', `${nextPath}${window.location.search}`);
    }
    window.scrollTo({ top: 0 });
  };

  const showToast = (message: string) => {
    setToast(message);
  };

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const handleAdminSignIn = async () => {
    setAuthError(null);
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      setAuthError(
        error instanceof Error
          ? error.message
          : 'Google sign-in was cancelled or blocked.'
      );
    } finally {
      setSigningIn(false);
    }
  };

  const handleAdminSignOut = async () => {
    setOrders([]);
    await signOut(auth);
    showToast('Signed out');
  };

  const activeCategories = useMemo(
    () =>
      settings.categories && settings.categories.length > 0
        ? settings.categories
        : [...PRODUCT_CATEGORIES],
    [settings.categories]
  );

  // Storefront always renders published products only
  const publishedProducts = useMemo(
    () => products.filter((p) => (p.status || 'published') === 'published'),
    [products]
  );

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const filteredProducts = useMemo(() => {
    const queryText = searchQuery.trim().toLowerCase();
    const list = publishedProducts.filter((product) => {
      if (showSavedOnly && !savedIds.includes(product.id)) return false;
      if (selectedCategory !== 'All' && product.category !== selectedCategory) {
        return false;
      }
      if (!queryText) return true;
      return (
        product.name.toLowerCase().includes(queryText) ||
        product.category.toLowerCase().includes(queryText) ||
        product.shortDescription.toLowerCase().includes(queryText)
      );
    });

    const sorted = [...list];
    if (sortBy === 'price_asc') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price_desc') {
      sorted.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'name_asc') {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    }
    return sorted;
  }, [
    publishedProducts,
    searchQuery,
    selectedCategory,
    sortBy,
    showSavedOnly,
    savedIds,
  ]);

  const handleAddToCart = (
    product: Product,
    variant: string,
    quantity: number
  ) => {
    if (product.stock <= 0) return;
    setCart((prev) => {
      const idx = prev.findIndex(
        (item) => item.productId === product.id && item.variant === variant
      );
      if (idx === -1) {
        return [
          ...prev,
          {
            productId: product.id,
            variant,
            quantity: Math.min(product.stock, quantity),
          },
        ];
      }
      const next = [...prev];
      next[idx] = {
        ...next[idx],
        quantity: Math.min(product.stock, next[idx].quantity + quantity),
      };
      return next;
    });
    showToast(`Added ${product.name} to bag`);
  };

  const handleQuickAdd = (product: Product) => {
    handleAddToCart(product, product.variants[0] || 'Standard', 1);
  };

  const handleUpdateCartQuantity = (
    productId: string,
    variant: string,
    delta: number
  ) => {
    const product = products.find((p) => p.id === productId);
    const maxStock = product?.stock ?? 99;
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.productId !== productId || item.variant !== variant) {
            return item;
          }
          const nextQty = Math.min(maxStock, item.quantity + delta);
          return nextQty <= 0 ? null : { ...item, quantity: nextQty };
        })
        .filter((item): item is CartItem => item !== null)
    );
  };

  const handleRemoveCartItem = (productId: string, variant: string) => {
    setCart((prev) =>
      prev.filter(
        (item) => !(item.productId === productId && item.variant === variant)
      )
    );
  };

  const handleToggleSave = (productId: string) => {
    setSavedIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  // Public customer checkout creates a validated Firestore order (strictly Preparing)
  const handlePlaceOrder = (
    customer: OrderCustomer,
    paymentMethod: PaymentMethod
  ): Order => {
    const items = cart
      .map((item) => {
        const product = products.find((p) => p.id === item.productId);
        if (!product) return null;
        return {
          productId: product.id,
          name: product.name.slice(0, 140),
          variant: item.variant.slice(0, 60),
          price: product.price,
          quantity: item.quantity,
          image: toStoredImageKey(product.image).slice(0, 500),
        };
      })
      .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

    const subtotal = items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    const shipping =
      subtotal >= settings.freeShippingThreshold ? 0 : settings.flatShippingFee;
    const total = subtotal + shipping;
    const orderNumber = `BV-${Math.floor(1000 + Math.random() * 9000)}`;
    const orderId = `${orderNumber}-${Date.now().toString(36)}`;

    const order: Order = {
      id: orderNumber,
      createdAt: new Date().toISOString(),
      status: 'Preparing',
      paymentMethod,
      subtotal,
      shipping,
      total,
      items,
      customer,
    };

    void (async () => {
      try {
        await setDoc(doc(db, 'orders', orderId), {
          orderNumber,
          status: 'Preparing',
          paymentMethod,
          subtotal,
          shipping,
          total,
          items: items.slice(0, 50),
          customer: {
            fullName: customer.fullName.slice(0, 120),
            email: customer.email.slice(0, 160),
            phone: customer.phone.slice(0, 40),
            address: customer.address.slice(0, 260),
            city: customer.city.slice(0, 100),
            postalCode: customer.postalCode.slice(0, 30),
          },
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        console.error('Order submission failed:', error);
        showToast('Could not save order right now. Please try again.');
      }
    })();

    setCart([]);
    return order;
  };

  // Admin Firestore mutations
  const handleSaveProduct = async (saved: Product, isNew: boolean) => {
    try {
      const safeId = saved.id.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 120);
      await setDoc(doc(db, 'products', safeId), serializeProduct(saved));
      showToast(
        isNew
          ? saved.status === 'draft'
            ? `Saved draft slot "${saved.name}"`
            : `Published "${saved.name}"`
          : `Updated "${saved.name}"`
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `products/${saved.id}`);
    }
  };

  const handleAddSlots = async (count: number) => {
    try {
      const batch = writeBatch(db);
      const startIdx = products.length + 1;
      const now = Date.now();
      const defaultCat = activeCategories[0] || 'General';
      for (let i = 0; i < count; i += 1) {
        const slotNum = startIdx + i;
        const slotId = `slot-${now}-${i}`;
        const slot: Product = {
          id: slotId,
          sku: `BV-SLOT-${String(slotNum).padStart(2, '0')}`,
          name: `New Fruit Slot ${slotNum}`,
          category: defaultCat,
          status: 'draft',
          price: 0,
          stock: 0,
          shortDescription: 'Draft listing ready to edit and publish.',
          description:
            'Open Edit Details to add artwork, pricing, rarity, and trade options.',
          image: '',
          variants: ['Physical Trade'],
          specs: [],
        };
        batch.set(doc(db, 'products', slotId), serializeProduct(slot));
      }
      await batch.commit();
      showToast(`Added ${count} new product ${count === 1 ? 'slot' : 'slots'}`);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'products');
    }
  };

  const handleDuplicateProduct = async (source: Product) => {
    const newId = `copy-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const clone: Product = {
      ...source,
      id: newId,
      sku: `${source.sku}-COPY`.slice(0, 64),
      name: `${source.name} (Copy)`.slice(0, 140),
      status: 'draft',
    };
    try {
      await setDoc(doc(db, 'products', newId), serializeProduct(clone));
      showToast(`Duplicated "${source.name}" as draft slot`);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `products/${newId}`);
    }
  };

  const handleUpdateProduct = async (
    productId: string,
    patch: Partial<Product>
  ) => {
    const current = products.find((p) => p.id === productId);
    if (!current) return;
    const merged: Product = { ...current, ...patch };
    try {
      await setDoc(doc(db, 'products', productId), serializeProduct(merged));
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `products/${productId}`);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    try {
      await deleteDoc(doc(db, 'products', productId));
      setCart((prev) => prev.filter((item) => item.productId !== productId));
      setSavedIds((prev) => prev.filter((id) => id !== productId));
      showToast('Product removed');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `products/${productId}`);
    }
  };

  const handleUpdateOrderStatus = async (
    orderId: string,
    status: OrderStatus
  ) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        status,
        updatedAt: serverTimestamp(),
      });
      showToast(`Order status updated to ${status}`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    try {
      await deleteDoc(doc(db, 'orders', orderId));
      showToast('Order removed');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `orders/${orderId}`);
    }
  };

  const handleUpdateSettings = async (next: StoreSettings) => {
    try {
      await setDoc(doc(db, 'settings', 'store'), serializeSettings(next));
      setSettings(next);
      showToast('Store settings saved');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'settings/store');
    }
  };

  const handleImportBackup = async (data: {
    products?: Product[];
    orders?: Order[];
    settings?: StoreSettings;
  }) => {
    try {
      if (data.products && data.products.length > 0) {
        const batch = writeBatch(db);
        for (const p of data.products.slice(0, 100)) {
          const safeId = p.id.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 120);
          batch.set(doc(db, 'products', safeId), serializeProduct(p));
        }
        await batch.commit();
      }
      if (data.settings) {
        await setDoc(
          doc(db, 'settings', 'store'),
          serializeSettings(data.settings)
        );
        setSettings(data.settings);
      }
      showToast('Backup imported to cloud database');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'products');
    }
  };

  const handleResetDemoData = async () => {
    try {
      const batch = writeBatch(db);
      for (const product of INITIAL_PRODUCTS) {
        batch.set(
          doc(db, 'products', product.id),
          serializeProduct({ ...product, status: 'published' })
        );
      }
      batch.set(doc(db, 'settings', 'store'), serializeSettings(DEFAULT_SETTINGS));
      await batch.commit();
      setSettings(DEFAULT_SETTINGS);
      showToast('Sample catalog published to cloud');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'products');
    }
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const categoryTabs = ['All', ...activeCategories];

  // Private Admin Route — strictly hidden behind verified owner Google Login
  if (view === 'admin') {
    if (!authReady || !isAdmin) {
      return (
        <AdminAuthGate
          storeName={settings.storeName}
          authReady={authReady}
          user={user}
          authError={authError}
          signingIn={signingIn}
          onSignIn={() => void handleAdminSignIn()}
          onSignOut={() => void handleAdminSignOut()}
          onBackToStore={() => navigateView('storefront')}
        />
      );
    }

    return (
      <>
        <AdminPanel
          products={products}
          orders={orders}
          settings={settings}
          adminEmail={user?.email || ''}
          onExitAdmin={() => navigateView('storefront')}
          onSignOut={() => void handleAdminSignOut()}
          onSaveProduct={(p, isNew) => void handleSaveProduct(p, isNew)}
          onAddSlots={(count) => void handleAddSlots(count)}
          onDuplicateProduct={(p) => void handleDuplicateProduct(p)}
          onUpdateProduct={(id, patch) => void handleUpdateProduct(id, patch)}
          onDeleteProduct={(id) => void handleDeleteProduct(id)}
          onUpdateOrderStatus={(id, status) =>
            void handleUpdateOrderStatus(id, status)
          }
          onDeleteOrder={(id) => void handleDeleteOrder(id)}
          onUpdateSettings={(next) => void handleUpdateSettings(next)}
          onImportBackup={(data) => void handleImportBackup(data)}
          onResetDemoData={() => void handleResetDemoData()}
          onNotify={showToast}
        />

        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="animate-toast-in fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-lg border border-[#F59E0B]/40 bg-[#111A2E] px-4 py-2.5 text-sm font-medium text-[#F8FAFC] shadow-xl"
          >
            {toast}
          </div>
        )}
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B1120] text-[#F8FAFC]">
      <Header
        storeName={settings.storeName}
        cartCount={cartCount}
        showBanner={settings.showBanner}
        bannerText={settings.bannerText}
        onDismissBanner={() =>
          setSettings((prev) => ({ ...prev, showBanner: false }))
        }
        onOpenCart={() => setCartOpen(true)}
        onNavigateSection={scrollToSection}
      />

      <main>
        <Hero
          featuredProducts={publishedProducts}
          currencySymbol={settings.currencySymbol}
          eyebrow={settings.heroEyebrow}
          title={settings.heroTitle}
          subtitle={settings.heroSubtitle}
          buttonText={settings.heroButtonText}
          onShopClick={() => scrollToSection('collection')}
          onStoryClick={() => scrollToSection('story')}
          onSelectProduct={(product) => setActiveProduct(product)}
        />

        {/* Featured Collection Section */}
        <section
          id="collection"
          className="mx-auto max-w-[1200px] border-t border-[#1F2D4A] px-5 py-14 sm:px-8 sm:py-20"
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-3xl font-bold tracking-[-0.02em] text-[#F8FAFC] sm:text-4xl">
                {settings.collectionTitle || 'Featured Stock'}
              </h2>
              <p className="mt-1.5 text-sm text-[#94A3B8]">
                <span className="tabular-nums font-medium text-[#F8FAFC]">{filteredProducts.length}</span>{' '}
                {filteredProducts.length === 1 ? 'listing' : 'listings'}
                {selectedCategory !== 'All' && (
                  <>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span>{selectedCategory}</span>
                  </>
                )}
                {showSavedOnly && (
                  <>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span>Saved only</span>
                  </>
                )}
              </p>
            </div>

            {/* Search & Sort controls */}
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative flex-1 sm:w-56 sm:flex-none">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748B]"
                  aria-hidden="true"
                />
                <label htmlFor="catalog-search" className="sr-only">
                  Search fruits and passes
                </label>
                <input
                  id="catalog-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search fruits, passes..."
                  className="min-h-[40px] w-full rounded-lg border border-[#1F2D4A] bg-[#111A2E] pl-9 pr-3 text-sm text-[#F8FAFC] placeholder:text-[#64748B] focus:border-[#F59E0B] focus:outline-none focus:ring-2 focus:ring-[#F59E0B]/20"
                />
              </div>

              <label htmlFor="catalog-sort" className="sr-only">
                Sort products
              </label>
              <select
                id="catalog-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="min-h-[40px] rounded-lg border border-[#1F2D4A] bg-[#111A2E] px-3 text-sm text-[#F8FAFC] focus:border-[#F59E0B] focus:outline-none"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="name_asc">Name: A to Z</option>
              </select>

              <button
                type="button"
                onClick={() => setShowSavedOnly((prev) => !prev)}
                aria-pressed={showSavedOnly}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B] ${
                  showSavedOnly
                    ? 'border-[#F59E0B] bg-[#F59E0B] text-[#0B1120]'
                    : 'border-[#1F2D4A] bg-[#111A2E] text-[#F8FAFC] hover:border-[#F59E0B]'
                }`}
              >
                <Heart
                  className="h-3.5 w-3.5 stroke-[1.75]"
                  fill={showSavedOnly ? 'currentColor' : 'none'}
                  aria-hidden="true"
                />
                <span className="tabular-nums">Saved ({savedIds.length})</span>
              </button>
            </div>
          </div>

          {/* Interactive category filter bar */}
          <div
            role="tablist"
            aria-label="Product categories"
            className="mt-6 flex items-center gap-1 overflow-x-auto pb-1"
          >
            <div className="inline-flex items-center gap-1 rounded-lg border border-[#1F2D4A] bg-[#111A2E] p-1">
              {categoryTabs.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedCategory(cat)}
                    className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B] ${
                      active
                        ? 'bg-[#F59E0B] text-[#0B1120]'
                        : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3-Column Product Grid */}
          {catalogLoading ? (
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((idx) => (
                <div
                  key={idx}
                  aria-hidden="true"
                  className="rounded-xl border border-[#1F2D4A] bg-[#111A2E] p-3.5"
                >
                  <div className="aspect-[4/3] w-full animate-pulse rounded-lg bg-[#141E33]" />
                  <div className="mt-4 h-3 w-24 animate-pulse rounded bg-[#1F2D4A]" />
                  <div className="mt-2 h-5 w-2/3 animate-pulse rounded bg-[#1F2D4A]" />
                  <div className="mt-2 h-3.5 w-full animate-pulse rounded bg-[#1F2D4A]/70" />
                  <div className="mt-5 flex items-center justify-between">
                    <div className="h-5 w-16 animate-pulse rounded bg-[#1F2D4A]" />
                    <div className="h-9 w-24 animate-pulse rounded-lg bg-[#1F2D4A]" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="mt-12 rounded-xl border border-dashed border-[#2A3B5E] bg-[#111A2E] px-6 py-16 text-center">
              <p className="font-display text-base font-semibold text-[#F8FAFC]">
                {publishedProducts.length === 0
                  ? 'No stock published yet'
                  : 'No matching fruits or passes found'}
              </p>
              <p className="mt-1 text-sm text-[#94A3B8]">
                {publishedProducts.length === 0
                  ? 'New Blox Fruits listings are being added soon. Please check back shortly.'
                  : 'Try clearing your search or category filter.'}
              </p>
              {publishedProducts.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('All');
                    setShowSavedOnly(false);
                  }}
                  className="mt-5 min-h-[40px] rounded-lg bg-[#F59E0B] px-4 text-sm font-semibold text-[#0B1120] hover:bg-[#D97706]"
                >
                  Reset Filters
                </button>
              )}
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  currencySymbol={settings.currencySymbol}
                  isSaved={savedIds.includes(product.id)}
                  onSelect={(item) => setActiveProduct(item)}
                  onQuickAdd={handleQuickAdd}
                  onToggleSave={handleToggleSave}
                />
              ))}
            </div>
          )}
        </section>

        <StorySection
          storeName={settings.storeName}
          currencySymbol={settings.currencySymbol}
          freeShippingThreshold={settings.freeShippingThreshold}
          storyTitle={settings.storyTitle}
          storyBody={settings.storyBody}
          onShopClick={() => scrollToSection('collection')}
        />
      </main>

      <Footer
        storeName={settings.storeName}
        contactEmail={settings.contactEmail}
        onNavigateSection={scrollToSection}
        onOpenCart={() => setCartOpen(true)}
      />

      {/* Product Detail Modal */}
      <ProductModal
        product={activeProduct}
        currencySymbol={settings.currencySymbol}
        isSaved={activeProduct ? savedIds.includes(activeProduct.id) : false}
        onClose={() => setActiveProduct(null)}
        onAddToCart={handleAddToCart}
        onToggleSave={handleToggleSave}
      />

      {/* Slide-Over Cart & Checkout Drawer */}
      <CartDrawer
        open={cartOpen}
        cart={cart}
        products={publishedProducts}
        settings={settings}
        onClose={() => setCartOpen(false)}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onPlaceOrder={handlePlaceOrder}
      />

      {/* Lightweight Toast Feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="animate-toast-in fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-lg border border-[#F59E0B]/40 bg-[#111A2E] px-4 py-2.5 text-sm font-medium text-[#F8FAFC] shadow-xl"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
