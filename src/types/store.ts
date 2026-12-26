export type ProductCategory = string;

export type ProductStatus = 'published' | 'draft';

export type OrderStatus = 'Preparing' | 'Shipped' | 'Delivered';

export type PaymentMethod = 'cod' | 'bank_transfer';

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: ProductCategory;
  status?: ProductStatus;
  price: number;
  compareAtPrice?: number;
  stock: number;
  badge?: string;
  shortDescription: string;
  description: string;
  image: string;
  variants: string[];
  specs: ProductSpec[];
  featured?: boolean;
}

export interface CartItem {
  productId: string;
  variant: string;
  quantity: number;
}

export interface OrderItem {
  productId: string;
  name: string;
  variant: string;
  price: number;
  quantity: number;
  image: string;
}

export interface OrderCustomer {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
}

export interface Order {
  id: string;
  createdAt: string;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  subtotal: number;
  shipping: number;
  total: number;
  items: OrderItem[];
  customer: OrderCustomer;
}

export interface StoreSettings {
  storeName: string;
  currencySymbol: string;
  freeShippingThreshold: number;
  flatShippingFee: number;
  contactEmail: string;
  bannerText: string;
  showBanner: boolean;
  categories?: string[];
  heroEyebrow?: string;
  heroTitle?: string;
  heroSubtitle?: string;
  heroButtonText?: string;
  collectionTitle?: string;
  storyTitle?: string;
  storyBody?: string;
}

export type SortOption = 'featured' | 'price_asc' | 'price_desc' | 'name_asc';
