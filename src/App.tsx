import { Heart, Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { AdminPanel } from './components/AdminPanel';
import { CartDrawer } from './components/CartDrawer';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ProductCard } from './components/ProductCard';
import { ProductModal } from './components/ProductModal';
import { StorySection } from './components/StorySection';
import {
  DEFAULT_SETTINGS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  PRODUCT_CATEGORIES,
} from './data/seed';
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
  products: 'kanso_products_v1',
  cart: 'kanso_cart_v1',
  saved: 'kanso_saved_v1',
  orders: 'kanso_orders_v1',
  settings: 'kanso_settings_v1',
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

export default function App() {
  const [view, setView] = useState<AppView>(readViewFromUrl);
  const [products, setProducts] = useState<Product[]>(() =>
    readStorage(STORAGE_KEYS.products, INITIAL_PRODUCTS)
  );
  const [cart, setCart] = useState<CartItem[]>(() =>
    readStorage(STORAGE_KEYS.cart, [])
  );
  const [savedIds, setSavedIds] = useState<string[]>(() =>
    readStorage(STORAGE_KEYS.saved, [])
  );
  const [orders, setOrders] = useState<Order[]>(() =>
    readStorage(STORAGE_KEYS.orders, INITIAL_ORDERS)
  );
  const [settings, setSettings] = useState<StoreSettings>(() =>
    readStorage(STORAGE_KEYS.settings, DEFAULT_SETTINGS)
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
    writeStorage(STORAGE_KEYS.products, products);
  }, [products]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.cart, cart);
  }, [cart]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.saved, savedIds);
  }, [savedIds]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.orders, orders);
  }, [orders]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.settings, settings);
    document.title =
      view === 'admin'
        ? `Admin Panel — ${settings.storeName}`
        : `${settings.storeName} — Everyday Objects & Modern Home Store`;
  }, [settings, view]);

  useEffect(() => {
    const syncViewFromUrl = () => setView(readViewFromUrl());
    window.addEventListener('hashchange', syncViewFromUrl);
    window.addEventListener('popstate', syncViewFromUrl);
    return () => {
      window.removeEventListener('hashchange', syncViewFromUrl);
      window.removeEventListener('popstate', syncViewFromUrl);
    };
  }, []);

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
      const nextUrl = `${nextPath}${window.location.search}`;
      window.history.replaceState(null, '', nextUrl);
    }
    window.scrollTo({ top: 0 });
  };

  const showToast = (message: string) => {
    setToast(message);
  };

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const activeCategories = useMemo(
    () =>
      settings.categories && settings.categories.length > 0
        ? settings.categories
        : [...PRODUCT_CATEGORIES],
    [settings.categories]
  );

  // Only published products appear on the public storefront
  const publishedProducts = useMemo(
    () => products.filter((p) => (p.status || 'published') === 'published'),
    [products]
  );

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = publishedProducts.filter((product) => {
      if (showSavedOnly && !savedIds.includes(product.id)) return false;
      if (selectedCategory !== 'All' && product.category !== selectedCategory) {
        return false;
      }
      if (!query) return true;
      return (
        product.name.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query) ||
        product.shortDescription.toLowerCase().includes(query)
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
          name: product.name,
          variant: item.variant,
          price: product.price,
          quantity: item.quantity,
          image: product.image,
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
    const nextNumber = 1042 + orders.length;

    const order: Order = {
      id: `KG-${nextNumber}`,
      createdAt: new Date().toISOString(),
      status: 'Preparing',
      paymentMethod,
      subtotal,
      shipping,
      total,
      items,
      customer,
    };

    // Decrement product inventory
    setProducts((prev) =>
      prev.map((product) => {
        const orderedQty = items
          .filter((item) => item.productId === product.id)
          .reduce((sum, item) => sum + item.quantity, 0);
        if (orderedQty === 0) return product;
        return { ...product, stock: Math.max(0, product.stock - orderedQty) };
      })
    );

    setOrders((prev) => [order, ...prev]);
    setCart([]);
    return order;
  };

  // Admin handlers
  const handleSaveProduct = (saved: Product, isNew: boolean) => {
    if (isNew) {
      setProducts((prev) => [saved, ...prev]);
      showToast(
        saved.status === 'draft'
          ? `Saved draft slot "${saved.name}"`
          : `Published "${saved.name}"`
      );
    } else {
      setProducts((prev) =>
        prev.map((p) => (p.id === saved.id ? saved : p))
      );
      showToast(`Updated "${saved.name}"`);
    }
  };

  const handleAddSlots = (count: number) => {
    const startIdx = products.length + 1;
    const now = Date.now();
    const defaultCat = activeCategories[0] || 'General';
    const newSlots: Product[] = Array.from({ length: count }, (_, i) => {
      const slotNum = startIdx + i;
      return {
        id: `slot-${now}-${i}`,
        sku: `KG-SLOT-${String(slotNum).padStart(2, '0')}`,
        name: `New Product Slot ${slotNum}`,
        category: defaultCat,
        status: 'draft',
        price: 0,
        stock: 0,
        shortDescription: 'Draft slot ready to edit and publish.',
        description: 'Open Edit Details to add photos, pricing, description, and options.',
        image: '',
        variants: ['Standard'],
        specs: [],
      };
    });
    setProducts((prev) => [...newSlots, ...prev]);
    showToast(`Added ${count} new product ${count === 1 ? 'slot' : 'slots'}`);
  };

  const handleDuplicateProduct = (source: Product) => {
    const clone: Product = {
      ...source,
      id: `copy-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      sku: `${source.sku}-COPY`,
      name: `${source.name} (Copy)`,
      status: 'draft',
    };
    setProducts((prev) => [clone, ...prev]);
    showToast(`Duplicated "${source.name}" as draft slot`);
  };

  const handleUpdateProduct = (productId: string, patch: Partial<Product>) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, ...patch } : p))
    );
  };

  const handleDeleteProduct = (productId: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    setCart((prev) => prev.filter((item) => item.productId !== productId));
    setSavedIds((prev) => prev.filter((id) => id !== productId));
    showToast('Product removed');
  };

  const handleUpdateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders((prev) =>
      prev.map((order) => (order.id === orderId ? { ...order, status } : order))
    );
    showToast(`Order #${orderId} set to ${status}`);
  };

  const handleDeleteOrder = (orderId: string) => {
    setOrders((prev) => prev.filter((order) => order.id !== orderId));
    showToast(`Order #${orderId} removed`);
  };

  const handleUpdateSettings = (next: StoreSettings) => {
    setSettings(next);
    showToast('Store settings saved');
  };

  const handleImportBackup = (data: {
    products?: Product[];
    orders?: Order[];
    settings?: StoreSettings;
  }) => {
    if (data.products) setProducts(data.products);
    if (data.orders) setOrders(data.orders);
    if (data.settings) setSettings(data.settings);
  };

  const handleResetDemoData = () => {
    setProducts(INITIAL_PRODUCTS);
    setOrders(INITIAL_ORDERS);
    setSettings(DEFAULT_SETTINGS);
    setCart([]);
    setSavedIds([]);
    setSelectedCategory('All');
    showToast('Sample store data restored');
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const categoryTabs = ['All', ...activeCategories];

  if (view === 'admin') {
    return (
      <>
        <AdminPanel
          products={products}
          orders={orders}
          settings={settings}
          onExitAdmin={() => navigateView('storefront')}
          onSaveProduct={handleSaveProduct}
          onAddSlots={handleAddSlots}
          onDuplicateProduct={handleDuplicateProduct}
          onUpdateProduct={handleUpdateProduct}
          onDeleteProduct={handleDeleteProduct}
          onUpdateOrderStatus={handleUpdateOrderStatus}
          onDeleteOrder={handleDeleteOrder}
          onUpdateSettings={handleUpdateSettings}
          onImportBackup={handleImportBackup}
          onResetDemoData={handleResetDemoData}
          onNotify={showToast}
        />

        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="animate-toast-in fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-md bg-[#111827] px-4 py-2.5 text-sm font-medium text-white shadow-lg"
          >
            {toast}
          </div>
        )}
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111827]">
      <Header
        storeName={settings.storeName}
        cartCount={cartCount}
        showBanner={settings.showBanner}
        bannerText={settings.bannerText}
        onDismissBanner={() =>
          setSettings((prev) => ({ ...prev, showBanner: false }))
        }
        onOpenCart={() => setCartOpen(true)}
        onOpenManager={() => navigateView('admin')}
        onNavigateSection={scrollToSection}
      />

      <main>
        <Hero
          featuredProducts={publishedProducts}
          currencySymbol={settings.currencySymbol}
          onShopClick={() => scrollToSection('collection')}
          onStoryClick={() => scrollToSection('story')}
          onSelectProduct={(product) => setActiveProduct(product)}
        />

        {/* Featured Collection Section */}
        <section
          id="collection"
          className="mx-auto max-w-[1200px] border-t border-[#E5E7EB] px-5 py-14 sm:px-8 sm:py-20"
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-3xl font-medium tracking-[-0.02em] text-[#111827] sm:text-4xl">
                Featured Collection
              </h2>
              <p className="mt-1.5 text-sm text-[#525866]">
                <span className="tabular-nums">{filteredProducts.length}</span>{' '}
                {filteredProducts.length === 1 ? 'item' : 'items'}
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
                  className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#6B7280]"
                  aria-hidden="true"
                />
                <label htmlFor="catalog-search" className="sr-only">
                  Search products
                </label>
                <input
                  id="catalog-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search objects..."
                  className="min-h-[40px] w-full rounded-md border border-[#E5E7EB] bg-white pl-9 pr-3 text-sm text-[#111827] placeholder:text-[#6B7280] focus:border-[#0F4C81] focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/15"
                />
              </div>

              <label htmlFor="catalog-sort" className="sr-only">
                Sort products
              </label>
              <select
                id="catalog-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="min-h-[40px] rounded-md border border-[#E5E7EB] bg-white px-3 text-sm text-[#111827] focus:border-[#0F4C81] focus:outline-none"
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
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-md border px-3.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C81] ${
                  showSavedOnly
                    ? 'border-[#0F4C81] bg-[#0F4C81] text-white'
                    : 'border-[#E5E7EB] bg-white text-[#111827] hover:border-[#111827]'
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
            <div className="inline-flex items-center gap-1 rounded-lg bg-[#F1F2F4] p-1">
              {categoryTabs.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedCategory(cat)}
                    className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C81] ${
                      active
                        ? 'bg-white text-[#111827] shadow-sm'
                        : 'text-[#525866] hover:text-[#111827]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3-Column Product Grid */}
          {filteredProducts.length === 0 ? (
            <div className="mt-12 rounded-lg border border-dashed border-[#D1D5DB] bg-white px-6 py-16 text-center">
              <p className="text-base font-medium text-[#111827]">
                No matching products found
              </p>
              <p className="mt-1 text-sm text-[#525866]">
                Try clearing your filters or publish a product slot in the Admin Panel.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                  setShowSavedOnly(false);
                }}
                className="mt-5 min-h-[40px] rounded-md bg-[#111827] px-4 text-sm font-medium text-white hover:bg-[#0F4C81]"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-x-7 gap-y-11 sm:grid-cols-2 lg:grid-cols-3">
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
          onOpenManager={() => navigateView('admin')}
        />
      </main>

      <Footer
        storeName={settings.storeName}
        contactEmail={settings.contactEmail}
        onNavigateSection={scrollToSection}
        onOpenManager={() => navigateView('admin')}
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
          className="animate-toast-in fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-md bg-[#111827] px-4 py-2.5 text-sm font-medium text-white shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
