import {
  ArrowLeft,
  Copy,
  Download,
  ExternalLink,
  Layers,
  LayoutDashboard,
  LogOut,
  Package,
  Pencil,
  Plus,
  Search,
  Settings,
  ShoppingCart,
  Trash2,
  Upload,
} from 'lucide-react';
import { ChangeEvent, FormEvent, useMemo, useState } from 'react';
import { PRODUCT_CATEGORIES } from '../data/seed';
import {
  Order,
  OrderStatus,
  Product,
  ProductStatus,
  StoreSettings,
} from '../types/store';
import { formatMoney, formatShortDate } from '../utils/format';
import { ProductEditorModal } from './ProductEditorModal';
import { SmartImage } from './SmartImage';

type AdminSection = 'overview' | 'products' | 'orders' | 'settings';
type ProductFilter = 'all' | 'published' | 'draft' | 'low_stock';
type OrderFilter = 'all' | OrderStatus;

interface AdminPanelProps {
  products: Product[];
  orders: Order[];
  settings: StoreSettings;
  adminEmail: string;
  onExitAdmin: () => void;
  onSignOut: () => void;
  onSaveProduct: (product: Product, isNew: boolean) => void;
  onAddSlots: (count: number) => void;
  onDuplicateProduct: (product: Product) => void;
  onUpdateProduct: (productId: string, patch: Partial<Product>) => void;
  onDeleteProduct: (productId: string) => void;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  onDeleteOrder: (orderId: string) => void;
  onUpdateSettings: (next: StoreSettings) => void;
  onImportBackup: (data: {
    products?: Product[];
    orders?: Order[];
    settings?: StoreSettings;
  }) => void;
  onResetDemoData: () => void;
  onNotify: (message: string) => void;
}

export function AdminPanel({
  products,
  orders,
  settings,
  adminEmail,
  onExitAdmin,
  onSignOut,
  onSaveProduct,
  onAddSlots,
  onDuplicateProduct,
  onUpdateProduct,
  onDeleteProduct,
  onUpdateOrderStatus,
  onDeleteOrder,
  onUpdateSettings,
  onImportBackup,
  onResetDemoData,
  onNotify,
}: AdminPanelProps) {
  const [section, setSection] = useState<AdminSection>('products');

  // Product view state
  const [productQuery, setProductQuery] = useState('');
  const [productFilter, setProductFilter] = useState<ProductFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [customSlotCount, setCustomSlotCount] = useState('3');
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Order view state
  const [orderQuery, setOrderQuery] = useState('');
  const [orderFilter, setOrderFilter] = useState<OrderFilter>('all');
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  // Settings view state
  const [draftSettings, setDraftSettings] = useState<StoreSettings>(settings);
  const [newCategory, setNewCategory] = useState('');

  const activeCategories =
    settings.categories && settings.categories.length > 0
      ? settings.categories
      : [...PRODUCT_CATEGORIES];

  // Computed metrics
  const publishedCount = useMemo(
    () => products.filter((p) => (p.status || 'published') === 'published').length,
    [products]
  );
  const draftCount = useMemo(
    () => products.filter((p) => p.status === 'draft').length,
    [products]
  );
  const lowStockCount = useMemo(
    () =>
      products.filter((p) => (p.status || 'published') === 'published' && p.stock <= 5)
        .length,
    [products]
  );
  const grossRevenue = useMemo(
    () => orders.reduce((sum, order) => sum + order.total, 0),
    [orders]
  );
  const openOrdersCount = useMemo(
    () => orders.filter((order) => order.status !== 'Delivered').length,
    [orders]
  );

  // Filtered lists
  const filteredProducts = useMemo(() => {
    const q = productQuery.trim().toLowerCase();
    return products.filter((product) => {
      const status: ProductStatus = product.status || 'published';
      if (productFilter === 'published' && status !== 'published') return false;
      if (productFilter === 'draft' && status !== 'draft') return false;
      if (
        productFilter === 'low_stock' &&
        (status !== 'published' || product.stock > 5)
      ) {
        return false;
      }
      if (categoryFilter !== 'All' && product.category !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        product.name.toLowerCase().includes(q) ||
        product.sku.toLowerCase().includes(q) ||
        product.category.toLowerCase().includes(q)
      );
    });
  }, [products, productQuery, productFilter, categoryFilter]);

  const filteredOrders = useMemo(() => {
    const q = orderQuery.trim().toLowerCase();
    return orders.filter((order) => {
      if (orderFilter !== 'all' && order.status !== orderFilter) return false;
      if (!q) return true;
      return (
        order.id.toLowerCase().includes(q) ||
        order.customer.fullName.toLowerCase().includes(q) ||
        order.customer.phone.toLowerCase().includes(q) ||
        order.customer.city.toLowerCase().includes(q)
      );
    });
  }, [orders, orderQuery, orderFilter]);

  const openNewEditor = () => {
    setEditingProduct(null);
    setEditorOpen(true);
  };

  const openEditEditor = (product: Product) => {
    setEditingProduct(product);
    setEditorOpen(true);
  };

  const handleAddCustomSlots = () => {
    const parsed = Number.parseInt(customSlotCount, 10);
    if (!Number.isFinite(parsed) || parsed < 1) return;
    const clamped = Math.min(50, parsed);
    onAddSlots(clamped);
    setProductFilter('all');
  };

  const handleSaveSettings = (e: FormEvent) => {
    e.preventDefault();
    onUpdateSettings({
      ...draftSettings,
      storeName: draftSettings.storeName.trim() || 'GoribSellersBD',
      currencySymbol: draftSettings.currencySymbol.trim() || '৳',
      freeShippingThreshold: Math.max(
        0,
        Number(draftSettings.freeShippingThreshold) || 0
      ),
      flatShippingFee: Math.max(0, Number(draftSettings.flatShippingFee) || 0),
      categories:
        draftSettings.categories && draftSettings.categories.length > 0
          ? draftSettings.categories
          : [...PRODUCT_CATEGORIES],
    });
  };

  const handleAddCategory = () => {
    const trimmed = newCategory.trim();
    if (!trimmed) return;
    const current =
      draftSettings.categories && draftSettings.categories.length > 0
        ? draftSettings.categories
        : [...activeCategories];
    if (current.some((c) => c.toLowerCase() === trimmed.toLowerCase())) {
      onNotify(`Category "${trimmed}" already exists`);
      return;
    }
    const nextCats = [...current, trimmed];
    const nextSettings = { ...draftSettings, categories: nextCats };
    setDraftSettings(nextSettings);
    onUpdateSettings(nextSettings);
    setNewCategory('');
  };

  const handleRemoveCategory = (cat: string) => {
    const current =
      draftSettings.categories && draftSettings.categories.length > 0
        ? draftSettings.categories
        : [...activeCategories];
    if (current.length <= 1) {
      onNotify('Keep at least one category');
      return;
    }
    const nextCats = current.filter((c) => c !== cat);
    const nextSettings = { ...draftSettings, categories: nextCats };
    setDraftSettings(nextSettings);
    onUpdateSettings(nextSettings);
  };

  const handleExportBackup = () => {
    const payload = JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        settings,
        products,
        orders,
      },
      null,
      2
    );
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const safeName =
      settings.storeName
        .toLowerCase()
        .replace(/[^a-z0-9-_]+/g, '-')
        .replace(/^-+|-+$/g, '') || 'store';
    a.download = `${safeName}-backup.json`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Store backup exported');
  };

  const handleImportFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      onNotify('Backup file is too large (max 2 MB)');
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result), (key, value) => {
          if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
            return undefined;
          }
          return value;
        });
        if (!parsed || typeof parsed !== 'object') {
          onNotify('Invalid backup file format');
          return;
        }
        const safeProducts = Array.isArray(parsed.products)
          ? parsed.products
              .filter(
                (p: unknown): p is Product =>
                  typeof p === 'object' &&
                  p !== null &&
                  typeof (p as Product).id === 'string' &&
                  typeof (p as Product).name === 'string' &&
                  typeof (p as Product).price === 'number' &&
                  Number.isFinite((p as Product).price) &&
                  (p as Product).price >= 0
              )
              .slice(0, 100)
          : undefined;
        const rawSettings =
          parsed.settings && typeof parsed.settings === 'object'
            ? (parsed.settings as Record<string, unknown>)
            : null;
        const safeSettings: StoreSettings | undefined = rawSettings
          ? {
              storeName: String(rawSettings.storeName ?? settings.storeName).slice(0, 80),
              currencySymbol: String(rawSettings.currencySymbol ?? settings.currencySymbol).slice(0, 8),
              freeShippingThreshold: Math.max(0, Number(rawSettings.freeShippingThreshold) || 0),
              flatShippingFee: Math.max(0, Number(rawSettings.flatShippingFee) || 0),
              contactEmail: String(rawSettings.contactEmail ?? settings.contactEmail).slice(0, 160),
              bannerText: String(rawSettings.bannerText ?? settings.bannerText).slice(0, 240),
              showBanner: Boolean(rawSettings.showBanner ?? settings.showBanner),
              categories: Array.isArray(rawSettings.categories)
                ? rawSettings.categories.map(String).slice(0, 30).filter(Boolean)
                : settings.categories,
              heroEyebrow: typeof rawSettings.heroEyebrow === 'string' ? rawSettings.heroEyebrow.slice(0, 120) : settings.heroEyebrow,
              heroTitle: typeof rawSettings.heroTitle === 'string' ? rawSettings.heroTitle.slice(0, 160) : settings.heroTitle,
              heroSubtitle: typeof rawSettings.heroSubtitle === 'string' ? rawSettings.heroSubtitle.slice(0, 420) : settings.heroSubtitle,
              heroButtonText: typeof rawSettings.heroButtonText === 'string' ? rawSettings.heroButtonText.slice(0, 48) : settings.heroButtonText,
              collectionTitle: typeof rawSettings.collectionTitle === 'string' ? rawSettings.collectionTitle.slice(0, 80) : settings.collectionTitle,
              storyTitle: typeof rawSettings.storyTitle === 'string' ? rawSettings.storyTitle.slice(0, 160) : settings.storyTitle,
              storyBody: typeof rawSettings.storyBody === 'string' ? rawSettings.storyBody.slice(0, 1000) : settings.storyBody,
            }
          : undefined;
        onImportBackup({
          products: safeProducts,
          settings: safeSettings,
        });
        if (safeSettings) {
          setDraftSettings(safeSettings);
        }
        onNotify('Backup imported successfully');
      } catch {
        onNotify('Could not read backup file');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const sectionLabel: Record<AdminSection, string> = {
    overview: 'Overview',
    products: 'Products & Slots',
    orders: 'Orders',
    settings: 'Store Settings',
  };

  const navItems: Array<{
    id: AdminSection;
    label: string;
    icon: typeof LayoutDashboard;
    count?: number;
  }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'products', label: 'Products & Slots', icon: Package, count: products.length },
    { id: 'orders', label: 'Orders', icon: ShoppingCart, count: orders.length },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="flex min-h-screen bg-[#FAFAFA] text-[#111827]">
      {/* Desktop Left Sidebar */}
      <aside className="hidden w-60 shrink-0 flex-col border-r border-[#E5E7EB] bg-white lg:flex">
        <div className="flex h-16 items-center border-b border-[#E5E7EB] px-5">
          <button
            type="button"
            onClick={onExitAdmin}
            className="font-display text-lg font-semibold tracking-tight text-[#111827] hover:text-[#0F4C81] whitespace-nowrap truncate"
          >
            {settings.storeName}
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-3" aria-label="Admin navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSection(item.id)}
                className={`flex min-h-[40px] w-full items-center justify-between rounded-md px-3 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#111827] text-white'
                    : 'text-[#525866] hover:bg-[#F1F2F4] hover:text-[#111827]'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon className="h-4 w-4 shrink-0 stroke-[1.75]" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </span>
                {typeof item.count === 'number' && (
                  <span
                    className={`ml-2 text-xs tabular-nums ${
                      active ? 'text-white/75' : 'text-[#6B7280]'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-[#E5E7EB] p-3">
          <button
            type="button"
            onClick={onExitAdmin}
            className="flex min-h-[40px] w-full items-center gap-2.5 rounded-md px-3 text-sm font-medium text-[#525866] transition-colors hover:bg-[#F1F2F4] hover:text-[#111827]"
          >
            <ExternalLink className="h-4 w-4 stroke-[1.75]" aria-hidden="true" />
            View Storefront
          </button>
          <button
            type="button"
            onClick={onSignOut}
            className="mt-1 flex min-h-[40px] w-full items-center gap-2.5 rounded-md px-3 text-sm font-medium text-[#525866] transition-colors hover:bg-red-50 hover:text-red-700"
          >
            <LogOut className="h-4 w-4 stroke-[1.75]" aria-hidden="true" />
            Sign Out
          </button>
          <p className="mt-2 truncate px-3 text-xs text-[#6B7280]" title={adminEmail}>
            Owner: {adminEmail}
          </p>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar Contract: Breadcrumb on left, 1–2 primary actions on right */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#E5E7EB] bg-white px-5 sm:px-8">
          <div className="flex min-w-0 items-center gap-3 text-sm">
            <button
              type="button"
              onClick={onExitAdmin}
              aria-label="Back to storefront"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#E5E7EB] text-[#525866] hover:border-[#111827] hover:text-[#111827] lg:hidden"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <p className="truncate text-[#525866]">
              <span>Admin</span>
              <span className="mx-2 text-[#D1D5DB]" aria-hidden="true">/</span>
              <span className="font-semibold text-[#111827]">
                {sectionLabel[section]}
              </span>
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onExitAdmin}
              className="hidden min-h-[38px] items-center gap-1.5 rounded-md border border-[#E5E7EB] bg-white px-3.5 text-xs font-medium text-[#111827] transition-colors hover:border-[#111827] sm:inline-flex whitespace-nowrap shrink-0"
            >
              View Storefront
            </button>
            <button
              type="button"
              onClick={openNewEditor}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md bg-[#0F4C81] px-4 text-xs font-medium text-white transition-colors hover:bg-[#0B3A63] whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5 stroke-[2]" aria-hidden="true" />
              Add Product
            </button>
            <button
              type="button"
              onClick={onSignOut}
              aria-label="Sign out"
              className="flex h-9 w-9 items-center justify-center rounded-md border border-[#E5E7EB] bg-white text-[#525866] hover:border-red-200 hover:bg-red-50 hover:text-red-700 lg:hidden"
            >
              <LogOut className="h-4 w-4 stroke-[1.75]" aria-hidden="true" />
            </button>
          </div>
        </header>

        {/* Mobile Section Switcher */}
        <div className="flex items-center gap-1 overflow-x-auto border-b border-[#E5E7EB] bg-white px-5 py-2.5 lg:hidden">
          {navItems.map((item) => {
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSection(item.id)}
                className={`min-h-[36px] rounded-md px-3 text-xs font-medium whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#111827] text-white'
                    : 'text-[#525866] hover:bg-[#F1F2F4] hover:text-[#111827]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Workspace Content */}
        <main className="mx-auto w-full max-w-[1200px] flex-1 px-5 py-7 sm:px-8">
          {/* OVERVIEW */}
          {section === 'overview' && (
            <div className="space-y-8">
              <div className="grid grid-cols-2 divide-y divide-[#E5E7EB] rounded-lg border border-[#E5E7EB] bg-white sm:grid-cols-4 sm:divide-x sm:divide-y-0">
                <div className="p-5">
                  <p className="text-xs font-medium text-[#525866]">
                    Published Products
                  </p>
                  <p className="mt-2 text-2xl font-semibold tabular-nums text-[#111827]">
                    {publishedCount}
                  </p>
                  <p className="mt-1 text-xs text-[#525866]">
                    Live on storefront
                  </p>
                </div>

                <div className="p-5">
                  <p className="text-xs font-medium text-[#525866]">
                    Draft Slots
                  </p>
                  <p className="mt-2 text-2xl font-semibold tabular-nums text-[#0F4C81]">
                    {draftCount}
                  </p>
                  <p className="mt-1 text-xs text-[#525866]">
                    Ready to fill & publish
                  </p>
                </div>

                <div className="p-5">
                  <p className="text-xs font-medium text-[#525866]">
                    Orders ({openOrdersCount} open)
                  </p>
                  <p className="mt-2 text-2xl font-semibold tabular-nums text-[#111827]">
                    {orders.length}
                  </p>
                  <p className="mt-1 text-xs text-[#525866]">
                    Total recorded orders
                  </p>
                </div>

                <div className="p-5">
                  <p className="text-xs font-medium text-[#525866]">
                    Gross Order Value
                  </p>
                  <p className="mt-2 text-2xl font-semibold tabular-nums text-[#111827]">
                    {formatMoney(grossRevenue, settings.currencySymbol)}
                  </p>
                  <p className="mt-1 text-xs text-[#525866]">
                    Across all orders
                  </p>
                </div>
              </div>

              {/* Quick Slot Expansion Panel */}
              <div className="flex flex-col justify-between gap-4 rounded-lg border border-[#E5E7EB] bg-white p-5 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-sm font-semibold text-[#111827]">
                    Expand Your Product Catalog
                  </h2>
                  <p className="mt-1 text-sm text-[#525866]">
                    Add ready-to-edit draft product slots with no limit. Fill details and publish whenever ready.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onAddSlots(3);
                      setSection('products');
                    }}
                    className="min-h-[38px] rounded-md border border-[#E5E7EB] bg-white px-3.5 text-xs font-medium text-[#111827] hover:border-[#111827] whitespace-nowrap"
                  >
                    + Add 3 Slots
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onAddSlots(6);
                      setSection('products');
                    }}
                    className="min-h-[38px] rounded-md bg-[#111827] px-3.5 text-xs font-medium text-white hover:bg-[#0F4C81] whitespace-nowrap"
                  >
                    + Add 6 Slots
                  </button>
                </div>
              </div>

              {/* Recent Orders & Low Stock */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="rounded-lg border border-[#E5E7EB] bg-white lg:col-span-7">
                  <div className="flex items-center justify-between border-b border-[#E5E7EB] px-5 py-3.5">
                    <h2 className="text-sm font-semibold text-[#111827]">
                      Recent Orders
                    </h2>
                    <button
                      type="button"
                      onClick={() => setSection('orders')}
                      className="text-xs font-medium text-[#0F4C81] hover:underline"
                    >
                      View all
                    </button>
                  </div>
                  {orders.length === 0 ? (
                    <p className="px-5 py-10 text-center text-sm text-[#525866]">
                      No orders placed yet.
                    </p>
                  ) : (
                    <div className="divide-y divide-[#E5E7EB]">
                      {orders.slice(0, 5).map((order) => (
                        <div
                          key={order.id}
                          className="flex items-center justify-between gap-4 px-5 py-3 text-sm"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-medium text-[#111827]">
                              {order.id} · {order.customer.fullName}
                            </p>
                            <p className="text-xs text-[#525866]">
                              {formatShortDate(order.createdAt)} · {order.status}
                            </p>
                          </div>
                          <span className="shrink-0 font-semibold tabular-nums text-[#111827]">
                            {formatMoney(order.total, settings.currencySymbol)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="rounded-lg border border-[#E5E7EB] bg-white lg:col-span-5">
                  <div className="flex items-center justify-between border-b border-[#E5E7EB] px-5 py-3.5">
                    <h2 className="text-sm font-semibold text-[#111827]">
                      Low Stock ({lowStockCount})
                    </h2>
                    <button
                      type="button"
                      onClick={() => {
                        setProductFilter('low_stock');
                        setSection('products');
                      }}
                      className="text-xs font-medium text-[#0F4C81] hover:underline"
                    >
                      Manage
                    </button>
                  </div>
                  {lowStockCount === 0 ? (
                    <p className="px-5 py-10 text-center text-sm text-[#525866]">
                      All published products have healthy inventory.
                    </p>
                  ) : (
                    <div className="divide-y divide-[#E5E7EB]">
                      {products
                        .filter(
                          (p) => (p.status || 'published') === 'published' && p.stock <= 5
                        )
                        .slice(0, 5)
                        .map((item) => (
                          <div
                            key={item.id}
                            className="flex items-center justify-between gap-3 px-5 py-3 text-sm"
                          >
                            <span className="truncate text-[#111827]">
                              {item.name}
                            </span>
                            <button
                              type="button"
                              onClick={() => openEditEditor(item)}
                              className="shrink-0 text-xs font-medium tabular-nums text-[#D97706] hover:underline"
                            >
                              {item.stock} left
                            </button>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* PRODUCTS & SLOTS */}
          {section === 'products' && (
            <div className="space-y-5">
              {/* Slot Generator Strip */}
              <div className="flex flex-col justify-between gap-4 rounded-lg border border-[#E5E7EB] bg-white p-4 sm:flex-row sm:items-center">
                <div className="flex items-start gap-3">
                  <Layers
                    className="mt-0.5 h-5 w-5 shrink-0 stroke-[1.75] text-[#0F4C81]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-sm font-semibold text-[#111827]">
                      Product Slots ({products.length} total)
                    </p>
                    <p className="text-xs text-[#525866]">
                      <span className="tabular-nums">{publishedCount}</span> published
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span className="tabular-nums">{draftCount}</span> draft slots waiting to be filled
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onAddSlots(1)}
                    className="min-h-[36px] rounded-md border border-[#E5E7EB] bg-white px-3 text-xs font-medium text-[#111827] hover:border-[#111827] whitespace-nowrap"
                  >
                    +1 Slot
                  </button>
                  <button
                    type="button"
                    onClick={() => onAddSlots(3)}
                    className="min-h-[36px] rounded-md border border-[#E5E7EB] bg-white px-3 text-xs font-medium text-[#111827] hover:border-[#111827] whitespace-nowrap"
                  >
                    +3 Slots
                  </button>
                  <button
                    type="button"
                    onClick={() => onAddSlots(6)}
                    className="min-h-[36px] rounded-md border border-[#E5E7EB] bg-white px-3 text-xs font-medium text-[#111827] hover:border-[#111827] whitespace-nowrap"
                  >
                    +6 Slots
                  </button>

                  <div className="inline-flex items-center overflow-hidden rounded-md border border-[#E5E7EB]">
                    <label htmlFor="custom-slot-count" className="sr-only">
                      Custom number of slots to add
                    </label>
                    <input
                      id="custom-slot-count"
                      type="number"
                      min="1"
                      max="50"
                      value={customSlotCount}
                      onChange={(e) => setCustomSlotCount(e.target.value)}
                      className="h-9 w-14 border-r border-[#E5E7EB] px-2 text-center text-xs tabular-nums text-[#111827] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleAddCustomSlots}
                      className="h-9 bg-[#111827] px-3 text-xs font-medium text-white hover:bg-[#0F4C81] whitespace-nowrap"
                    >
                      Add Slots
                    </button>
                  </div>
                </div>
              </div>

              {/* Filter & Search Toolbar */}
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div className="inline-flex items-center gap-1 overflow-x-auto rounded-lg bg-[#F1F2F4] p-1">
                  {(
                    [
                      { id: 'all', label: `All (${products.length})` },
                      { id: 'published', label: `Published (${publishedCount})` },
                      { id: 'draft', label: `Drafts (${draftCount})` },
                      { id: 'low_stock', label: `Low Stock (${lowStockCount})` },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setProductFilter(item.id)}
                      className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap tabular-nums ${
                        productFilter === item.id
                          ? 'bg-white text-[#111827] shadow-sm'
                          : 'text-[#525866] hover:text-[#111827]'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <div className="relative flex-1 sm:w-52 sm:flex-none">
                    <Search
                      className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#6B7280]"
                      aria-hidden="true"
                    />
                    <label htmlFor="admin-prod-search" className="sr-only">
                      Search products
                    </label>
                    <input
                      id="admin-prod-search"
                      type="search"
                      value={productQuery}
                      onChange={(e) => setProductQuery(e.target.value)}
                      placeholder="Search name or SKU..."
                      className="min-h-[38px] w-full rounded-md border border-[#E5E7EB] bg-white pl-8 pr-3 text-xs text-[#111827] placeholder:text-[#6B7280] focus:border-[#0F4C81] focus:outline-none"
                    />
                  </div>

                  <select
                    aria-label="Filter by category"
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="min-h-[38px] rounded-md border border-[#E5E7EB] bg-white px-2.5 text-xs text-[#111827] focus:border-[#0F4C81] focus:outline-none"
                  >
                    <option value="All">All Categories</option>
                    {activeCategories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* High-Density Product Table */}
              <div className="overflow-x-auto rounded-lg border border-[#E5E7EB] bg-white">
                {filteredProducts.length === 0 ? (
                  <div className="px-6 py-16 text-center">
                    <p className="text-sm font-medium text-[#111827]">
                      No products or slots match this view
                    </p>
                    <p className="mt-1 text-xs text-[#525866]">
                      Add a new product or generate draft slots to grow your catalog.
                    </p>
                    <div className="mt-5 flex justify-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          setProductQuery('');
                          setProductFilter('all');
                          setCategoryFilter('All');
                        }}
                        className="min-h-[38px] rounded-md border border-[#E5E7EB] bg-white px-4 text-xs font-medium text-[#111827] hover:border-[#111827]"
                      >
                        Reset Filters
                      </button>
                      <button
                        type="button"
                        onClick={openNewEditor}
                        className="min-h-[38px] rounded-md bg-[#0F4C81] px-4 text-xs font-medium text-white hover:bg-[#0B3A63]"
                      >
                        Add Product
                      </button>
                    </div>
                  </div>
                ) : (
                  <table className="w-full min-w-[780px] border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#E5E7EB] bg-[#FAFAFA] text-xs font-medium text-[#525866]">
                        <th className="py-2.5 pl-4 pr-3">Product / Slot</th>
                        <th className="px-3 py-2.5">Category</th>
                        <th className="px-3 py-2.5">Visibility</th>
                        <th className="px-3 py-2.5 text-right">
                          Price ({settings.currencySymbol})
                        </th>
                        <th className="px-3 py-2.5 text-right">Stock</th>
                        <th className="py-2.5 pl-3 pr-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E7EB]">
                      {filteredProducts.map((product) => {
                        const isDraft = product.status === 'draft';
                        return (
                          <tr
                            key={product.id}
                            className="transition-colors hover:bg-[#FAFAFA]"
                          >
                            <td className="py-2.5 pl-4 pr-3">
                              <div className="flex items-center gap-3">
                                <div className="h-10 w-12 shrink-0 overflow-hidden rounded border border-[#E5E7EB] bg-[#F1F2F4]">
                                  <SmartImage
                                    src={product.image}
                                    alt={product.name}
                                    className="h-full w-full object-cover"
                                  />
                                </div>
                                <div className="min-w-0">
                                  <button
                                    type="button"
                                    onClick={() => openEditEditor(product)}
                                    className="block max-w-[240px] truncate text-left text-sm font-medium text-[#111827] hover:text-[#0F4C81]"
                                  >
                                    {product.name}
                                  </button>
                                  <p className="text-xs tabular-nums text-[#6B7280]">
                                    {product.sku}
                                  </p>
                                </div>
                              </div>
                            </td>

                            <td className="px-3 py-2.5 text-xs text-[#525866]">
                              {product.category}
                            </td>

                            <td className="px-3 py-2.5">
                              <button
                                type="button"
                                onClick={() => {
                                  if (isDraft && product.price <= 0) {
                                    openEditEditor(product);
                                    onNotify(
                                      'Set a product price before publishing this slot'
                                    );
                                    return;
                                  }
                                  onUpdateProduct(product.id, {
                                    status: isDraft ? 'published' : 'draft',
                                  });
                                }}
                                className={`text-xs font-medium hover:underline ${
                                  isDraft ? 'text-[#D97706]' : 'text-[#16A34A]'
                                }`}
                              >
                                {isDraft ? 'Draft · Publish' : 'Published'}
                              </button>
                            </td>

                            <td className="px-3 py-2.5 text-right">
                              <input
                                type="number"
                                min="0"
                                step="0.01"
                                aria-label={`Price for ${product.name}`}
                                value={product.price}
                                onChange={(e) => {
                                  const val = Number.parseFloat(e.target.value);
                                  if (Number.isFinite(val) && val >= 0) {
                                    onUpdateProduct(product.id, { price: val });
                                  }
                                }}
                                className="h-8 w-20 rounded border border-[#E5E7EB] bg-white px-2 text-right text-xs tabular-nums text-[#111827] focus:border-[#0F4C81] focus:outline-none"
                              />
                            </td>

                            <td className="px-3 py-2.5 text-right">
                              <input
                                type="number"
                                min="0"
                                step="1"
                                aria-label={`Stock for ${product.name}`}
                                value={product.stock}
                                onChange={(e) => {
                                  const val = Number.parseInt(e.target.value, 10);
                                  if (Number.isFinite(val) && val >= 0) {
                                    onUpdateProduct(product.id, { stock: val });
                                  }
                                }}
                                className="h-8 w-16 rounded border border-[#E5E7EB] bg-white px-2 text-right text-xs tabular-nums text-[#111827] focus:border-[#0F4C81] focus:outline-none"
                              />
                            </td>

                            <td className="py-2.5 pl-3 pr-4">
                              <div className="flex items-center justify-end gap-1">
                                <button
                                  type="button"
                                  onClick={() => openEditEditor(product)}
                                  aria-label={`Edit ${product.name}`}
                                  title="Edit details"
                                  className="flex h-8 w-8 items-center justify-center rounded text-[#525866] hover:bg-[#F1F2F4] hover:text-[#111827]"
                                >
                                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onDuplicateProduct(product)}
                                  aria-label={`Duplicate ${product.name}`}
                                  title="Duplicate as draft slot"
                                  className="flex h-8 w-8 items-center justify-center rounded text-[#525866] hover:bg-[#F1F2F4] hover:text-[#111827]"
                                >
                                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onDeleteProduct(product.id)}
                                  aria-label={`Delete ${product.name}`}
                                  title="Delete"
                                  className="flex h-8 w-8 items-center justify-center rounded text-[#525866] hover:bg-red-50 hover:text-red-600"
                                >
                                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {/* ORDERS */}
          {section === 'orders' && (
            <div className="space-y-5">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div className="inline-flex items-center gap-1 overflow-x-auto rounded-lg bg-[#F1F2F4] p-1">
                  {(['all', 'Preparing', 'Shipped', 'Delivered'] as const).map(
                    (status) => (
                      <button
                        key={status}
                        type="button"
                        onClick={() => setOrderFilter(status)}
                        className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                          orderFilter === status
                            ? 'bg-white text-[#111827] shadow-sm'
                            : 'text-[#525866] hover:text-[#111827]'
                        }`}
                      >
                        {status === 'all' ? `All (${orders.length})` : status}
                      </button>
                    )
                  )}
                </div>

                <div className="relative sm:w-64">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#6B7280]"
                    aria-hidden="true"
                  />
                  <label htmlFor="admin-order-search" className="sr-only">
                    Search orders
                  </label>
                  <input
                    id="admin-order-search"
                    type="search"
                    value={orderQuery}
                    onChange={(e) => setOrderQuery(e.target.value)}
                    placeholder="Order #, customer, phone..."
                    className="min-h-[38px] w-full rounded-md border border-[#E5E7EB] bg-white pl-8 pr-3 text-xs text-[#111827] placeholder:text-[#6B7280] focus:border-[#0F4C81] focus:outline-none"
                  />
                </div>
              </div>

              <div className="overflow-x-auto rounded-lg border border-[#E5E7EB] bg-white">
                {filteredOrders.length === 0 ? (
                  <p className="px-6 py-16 text-center text-sm text-[#525866]">
                    No orders found.
                  </p>
                ) : (
                  <table className="w-full min-w-[740px] border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#E5E7EB] bg-[#FAFAFA] text-xs font-medium text-[#525866]">
                        <th className="py-2.5 pl-4 pr-3">Order</th>
                        <th className="px-3 py-2.5">Customer</th>
                        <th className="px-3 py-2.5">Payment</th>
                        <th className="px-3 py-2.5">Status</th>
                        <th className="px-3 py-2.5 text-right">Total</th>
                        <th className="py-2.5 pl-3 pr-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E7EB]">
                      {filteredOrders.map((order) => {
                        const isExpanded = expandedOrderId === order.id;
                        return (
                          <tr key={order.id} className="align-top">
                            <td className="py-3 pl-4 pr-3">
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedOrderId(isExpanded ? null : order.id)
                                }
                                className="font-semibold tabular-nums text-[#0F4C81] hover:underline"
                              >
                                #{order.id}
                              </button>
                              <p className="text-xs text-[#6B7280]">
                                {formatShortDate(order.createdAt)}
                              </p>
                              {isExpanded && (
                                <ul className="mt-2.5 space-y-1 border-t border-[#E5E7EB] pt-2 text-xs text-[#525866]">
                                  {order.items.map((item) => (
                                    <li key={`${item.productId}-${item.variant}`}>
                                      {item.quantity} × {item.name} ({item.variant})
                                    </li>
                                  ))}
                                </ul>
                              )}
                            </td>

                            <td className="px-3 py-3 text-xs">
                              <p className="font-medium text-[#111827]">
                                {order.customer.fullName}
                              </p>
                              <p className="text-[#525866]">
                                {order.customer.phone}
                              </p>
                              {isExpanded && (
                                <p className="mt-1 text-[#525866]">
                                  {order.customer.address}, {order.customer.city}{' '}
                                  {order.customer.postalCode}
                                </p>
                              )}
                            </td>

                            <td className="px-3 py-3 text-xs text-[#525866]">
                              {order.paymentMethod === 'cod'
                                ? 'Cash on Delivery'
                                : 'Bank Transfer'}
                            </td>

                            <td className="px-3 py-3">
                              <select
                                aria-label={`Status for order ${order.id}`}
                                value={order.status}
                                onChange={(e) =>
                                  onUpdateOrderStatus(
                                    order.id,
                                    e.target.value as OrderStatus
                                  )
                                }
                                className="h-8 rounded-md border border-[#E5E7EB] bg-white px-2 text-xs font-medium text-[#111827] focus:border-[#0F4C81] focus:outline-none"
                              >
                                <option value="Preparing">Preparing</option>
                                <option value="Shipped">Shipped</option>
                                <option value="Delivered">Delivered</option>
                              </select>
                            </td>

                            <td className="px-3 py-3 text-right font-semibold tabular-nums text-[#111827]">
                              {formatMoney(order.total, settings.currencySymbol)}
                            </td>

                            <td className="py-3 pl-3 pr-4 text-right">
                              <button
                                type="button"
                                onClick={() => onDeleteOrder(order.id)}
                                aria-label={`Delete order ${order.id}`}
                                className="inline-flex h-8 w-8 items-center justify-center rounded text-[#6B7280] hover:bg-red-50 hover:text-red-600"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {/* SETTINGS */}
          {section === 'settings' && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <form
                onSubmit={handleSaveSettings}
                className="space-y-4 rounded-lg border border-[#E5E7EB] bg-white p-6 lg:col-span-7"
              >
                <h2 className="text-base font-semibold text-[#111827]">
                  Store Configuration
                </h2>

                <div>
                  <label htmlFor="adm-store-name" className="block text-xs font-medium text-[#111827]">
                    Store Name
                  </label>
                  <input
                    id="adm-store-name"
                    type="text"
                    value={draftSettings.storeName}
                    onChange={(e) =>
                      setDraftSettings({
                        ...draftSettings,
                        storeName: e.target.value,
                      })
                    }
                    className="mt-1.5 min-h-[40px] w-full rounded-md border border-[#E5E7EB] px-3 text-sm text-[#111827] focus:border-[#0F4C81] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label htmlFor="adm-currency" className="block text-xs font-medium text-[#111827]">
                      Currency
                    </label>
                    <select
                      id="adm-currency"
                      value={draftSettings.currencySymbol}
                      onChange={(e) =>
                        setDraftSettings({
                          ...draftSettings,
                          currencySymbol: e.target.value,
                        })
                      }
                      className="mt-1.5 min-h-[40px] w-full rounded-md border border-[#E5E7EB] bg-white px-2.5 text-sm text-[#111827] focus:border-[#0F4C81] focus:outline-none"
                    >
                      <option value="$">$ (USD)</option>
                      <option value="€">€ (EUR)</option>
                      <option value="£">£ (GBP)</option>
                      <option value="₹">₹ (INR)</option>
                      <option value="৳">৳ (BDT)</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="adm-free-ship" className="block text-xs font-medium text-[#111827]">
                      Free Shipping At
                    </label>
                    <input
                      id="adm-free-ship"
                      type="number"
                      min="0"
                      value={draftSettings.freeShippingThreshold}
                      onChange={(e) =>
                        setDraftSettings({
                          ...draftSettings,
                          freeShippingThreshold: Number(e.target.value),
                        })
                      }
                      className="mt-1.5 min-h-[40px] w-full rounded-md border border-[#E5E7EB] px-3 text-sm tabular-nums text-[#111827] focus:border-[#0F4C81] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="adm-flat-ship" className="block text-xs font-medium text-[#111827]">
                      Flat Shipping Fee
                    </label>
                    <input
                      id="adm-flat-ship"
                      type="number"
                      min="0"
                      value={draftSettings.flatShippingFee}
                      onChange={(e) =>
                        setDraftSettings({
                          ...draftSettings,
                          flatShippingFee: Number(e.target.value),
                        })
                      }
                      className="mt-1.5 min-h-[40px] w-full rounded-md border border-[#E5E7EB] px-3 text-sm tabular-nums text-[#111827] focus:border-[#0F4C81] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="adm-email" className="block text-xs font-medium text-[#111827]">
                    Contact Email
                  </label>
                  <input
                    id="adm-email"
                    type="email"
                    value={draftSettings.contactEmail}
                    onChange={(e) =>
                      setDraftSettings({
                        ...draftSettings,
                        contactEmail: e.target.value,
                      })
                    }
                    className="mt-1.5 min-h-[40px] w-full rounded-md border border-[#E5E7EB] px-3 text-sm text-[#111827] focus:border-[#0F4C81] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="adm-banner" className="block text-xs font-medium text-[#111827]">
                    Top Announcement Banner
                  </label>
                  <input
                    id="adm-banner"
                    type="text"
                    value={draftSettings.bannerText}
                    onChange={(e) =>
                      setDraftSettings({
                        ...draftSettings,
                        bannerText: e.target.value,
                      })
                    }
                    className="mt-1.5 min-h-[40px] w-full rounded-md border border-[#E5E7EB] px-3 text-sm text-[#111827] focus:border-[#0F4C81] focus:outline-none"
                  />
                  <label className="mt-2.5 inline-flex items-center gap-2 text-xs text-[#525866]">
                    <input
                      type="checkbox"
                      checked={draftSettings.showBanner}
                      onChange={(e) =>
                        setDraftSettings({
                          ...draftSettings,
                          showBanner: e.target.checked,
                        })
                      }
                      className="rounded border-[#D1D5DB] text-[#0F4C81] focus:ring-[#0F4C81]"
                    />
                    Display announcement bar on storefront
                  </label>
                </div>

                {/* Homepage Text Editor */}
                <div className="space-y-4 border-t border-[#E5E7EB] pt-5">
                  <div>
                    <h3 className="text-sm font-semibold text-[#111827]">
                      Homepage Text
                    </h3>
                    <p className="mt-0.5 text-xs text-[#525866]">
                      Customize your main storefront headline, description, and section titles in English or Bangla.
                    </p>
                  </div>

                  <div>
                    <label htmlFor="adm-hero-eyebrow" className="block text-xs font-medium text-[#111827]">
                      Small Top Label
                    </label>
                    <input
                      id="adm-hero-eyebrow"
                      type="text"
                      value={draftSettings.heroEyebrow ?? ''}
                      onChange={(e) =>
                        setDraftSettings({
                          ...draftSettings,
                          heroEyebrow: e.target.value,
                        })
                      }
                      placeholder="Roblox Blox Fruits · Verified Stock & Fast Trades"
                      className="mt-1.5 min-h-[40px] w-full rounded-md border border-[#E5E7EB] px-3 text-sm text-[#111827] focus:border-[#0F4C81] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="adm-hero-title" className="block text-xs font-medium text-[#111827]">
                      Main Hero Headline
                    </label>
                    <input
                      id="adm-hero-title"
                      type="text"
                      value={draftSettings.heroTitle ?? ''}
                      onChange={(e) =>
                        setDraftSettings({
                          ...draftSettings,
                          heroTitle: e.target.value,
                        })
                      }
                      placeholder="Mythical fruits, gamepasses, and raid gear."
                      className="mt-1.5 min-h-[40px] w-full rounded-md border border-[#E5E7EB] px-3 text-sm text-[#111827] focus:border-[#0F4C81] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="adm-hero-subtitle" className="block text-xs font-medium text-[#111827]">
                      Hero Description
                    </label>
                    <textarea
                      id="adm-hero-subtitle"
                      rows={2}
                      value={draftSettings.heroSubtitle ?? ''}
                      onChange={(e) =>
                        setDraftSettings({
                          ...draftSettings,
                          heroSubtitle: e.target.value,
                        })
                      }
                      placeholder="Short introduction below your main headline..."
                      className="mt-1.5 w-full rounded-md border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827] focus:border-[#0F4C81] focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="adm-hero-btn" className="block text-xs font-medium text-[#111827]">
                        Hero Button Text
                      </label>
                      <input
                        id="adm-hero-btn"
                        type="text"
                        value={draftSettings.heroButtonText ?? ''}
                        onChange={(e) =>
                          setDraftSettings({
                            ...draftSettings,
                            heroButtonText: e.target.value,
                          })
                        }
                        placeholder="Shop Collection"
                        className="mt-1.5 min-h-[40px] w-full rounded-md border border-[#E5E7EB] px-3 text-sm text-[#111827] focus:border-[#0F4C81] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label htmlFor="adm-col-title" className="block text-xs font-medium text-[#111827]">
                        Collection Section Title
                      </label>
                      <input
                        id="adm-col-title"
                        type="text"
                        value={draftSettings.collectionTitle ?? ''}
                        onChange={(e) =>
                          setDraftSettings({
                            ...draftSettings,
                            collectionTitle: e.target.value,
                          })
                        }
                        placeholder="Featured Collection"
                        className="mt-1.5 min-h-[40px] w-full rounded-md border border-[#E5E7EB] px-3 text-sm text-[#111827] focus:border-[#0F4C81] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="adm-story-title" className="block text-xs font-medium text-[#111827]">
                      About / Story Heading
                    </label>
                    <input
                      id="adm-story-title"
                      type="text"
                      value={draftSettings.storyTitle ?? ''}
                      onChange={(e) =>
                        setDraftSettings({
                          ...draftSettings,
                          storyTitle: e.target.value,
                        })
                      }
                      placeholder="Built for fewer, better things in everyday spaces."
                      className="mt-1.5 min-h-[40px] w-full rounded-md border border-[#E5E7EB] px-3 text-sm text-[#111827] focus:border-[#0F4C81] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="adm-story-body" className="block text-xs font-medium text-[#111827]">
                      About / Story Paragraph
                    </label>
                    <textarea
                      id="adm-story-body"
                      rows={3}
                      value={draftSettings.storyBody ?? ''}
                      onChange={(e) =>
                        setDraftSettings({
                          ...draftSettings,
                          storyBody: e.target.value,
                        })
                      }
                      placeholder="Tell customers about your store and products..."
                      className="mt-1.5 w-full rounded-md border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827] focus:border-[#0F4C81] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="min-h-[42px] rounded-md bg-[#0F4C81] px-5 text-sm font-medium text-white hover:bg-[#0B3A63]"
                  >
                    Save Store Settings
                  </button>
                </div>
              </form>

              <div className="space-y-6 lg:col-span-5">
                {/* Category Manager */}
                <div className="rounded-lg border border-[#E5E7EB] bg-white p-6">
                  <h2 className="text-base font-semibold text-[#111827]">
                    Product Categories
                  </h2>
                  <p className="mt-1 text-xs text-[#525866]">
                    Used for storefront filter tabs and product dropdowns.
                  </p>

                  <div className="mt-4 flex gap-2">
                    <label htmlFor="new-cat-input" className="sr-only">
                      New category name
                    </label>
                    <input
                      id="new-cat-input"
                      type="text"
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddCategory();
                        }
                      }}
                      placeholder="Add category (e.g. Apparel)"
                      className="min-h-[38px] flex-1 rounded-md border border-[#E5E7EB] px-3 text-xs text-[#111827] focus:border-[#0F4C81] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleAddCategory}
                      className="min-h-[38px] rounded-md bg-[#111827] px-3.5 text-xs font-medium text-white hover:bg-[#0F4C81] whitespace-nowrap"
                    >
                      Add
                    </button>
                  </div>

                  <ul className="mt-4 divide-y divide-[#E5E7EB] border-t border-[#E5E7EB]">
                    {activeCategories.map((cat) => (
                      <li
                        key={cat}
                        className="flex items-center justify-between py-2 text-sm"
                      >
                        <span className="text-[#111827]">{cat}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveCategory(cat)}
                          aria-label={`Remove ${cat} category`}
                          className="text-xs text-[#6B7280] hover:text-red-600"
                        >
                          Remove
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Data Backup */}
                <div className="rounded-lg border border-[#E5E7EB] bg-white p-6">
                  <h2 className="text-base font-semibold text-[#111827]">
                    Backup & Reset
                  </h2>
                  <p className="mt-1 text-xs text-[#525866]">
                    Export your products, slots, orders, and settings as a JSON file.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={handleExportBackup}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-[#E5E7EB] bg-white px-3.5 text-xs font-medium text-[#111827] hover:border-[#111827]"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      Export JSON
                    </button>
                    <label className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-md border border-[#E5E7EB] bg-white px-3.5 text-xs font-medium text-[#111827] hover:border-[#111827]">
                      <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                      Import JSON
                      <input
                        type="file"
                        accept="application/json"
                        onChange={handleImportFile}
                        className="sr-only"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={onResetDemoData}
                      className="min-h-[38px] rounded-md border border-red-200 bg-white px-3.5 text-xs font-medium text-red-700 hover:bg-red-50"
                    >
                      Reset Sample Data
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      <ProductEditorModal
        open={editorOpen}
        product={editingProduct}
        categories={activeCategories}
        currencySymbol={settings.currencySymbol}
        onClose={() => setEditorOpen(false)}
        onSave={onSaveProduct}
      />
    </div>
  );
}
