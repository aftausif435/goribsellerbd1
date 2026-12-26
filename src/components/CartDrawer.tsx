import { ArrowLeft, CheckCircle2, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import {
  CartItem,
  Order,
  OrderCustomer,
  PaymentMethod,
  Product,
  StoreSettings,
} from '../types/store';
import { formatMoney } from '../utils/format';
import { SmartImage } from './SmartImage';

type DrawerStep = 'bag' | 'checkout' | 'confirmed';

interface CartDrawerProps {
  open: boolean;
  cart: CartItem[];
  products: Product[];
  settings: StoreSettings;
  onClose: () => void;
  onUpdateQuantity: (productId: string, variant: string, delta: number) => void;
  onRemoveItem: (productId: string, variant: string) => void;
  onPlaceOrder: (customer: OrderCustomer, paymentMethod: PaymentMethod) => Order;
}

const EMPTY_CUSTOMER: OrderCustomer = {
  fullName: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  postalCode: '',
};

export function CartDrawer({
  open,
  cart,
  products,
  settings,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onPlaceOrder,
}: CartDrawerProps) {
  const [step, setStep] = useState<DrawerStep>('bag');
  const [customer, setCustomer] = useState<OrderCustomer>(EMPTY_CUSTOMER);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [errorMessage, setErrorMessage] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open && step === 'confirmed') {
      setStep('bag');
      setConfirmedOrder(null);
    }
  }, [open, step]);

  if (!open) return null;

  const detailedItems = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) return null;
      return { ...item, product };
    })
    .filter((entry): entry is CartItem & { product: Product } => entry !== null);

  const subtotal = detailedItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const shipping =
    subtotal === 0 || subtotal >= settings.freeShippingThreshold
      ? 0
      : settings.flatShippingFee;
  const total = subtotal + shipping;
  const remainingForFree = Math.max(0, settings.freeShippingThreshold - subtotal);
  const progressPct = Math.min(
    100,
    settings.freeShippingThreshold > 0
      ? (subtotal / settings.freeShippingThreshold) * 100
      : 100
  );

  const handleCheckoutSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (
      !customer.fullName.trim() ||
      !customer.phone.trim() ||
      !customer.address.trim() ||
      !customer.city.trim()
    ) {
      setErrorMessage('Please fill in your name, phone, street address, and city.');
      return;
    }
    if (customer.email.trim() && !customer.email.includes('@')) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }
    setErrorMessage('');
    const created = onPlaceOrder(
      {
        fullName: customer.fullName.trim(),
        email: customer.email.trim(),
        phone: customer.phone.trim(),
        address: customer.address.trim(),
        city: customer.city.trim(),
        postalCode: customer.postalCode.trim(),
      },
      paymentMethod
    );
    setConfirmedOrder(created);
    setCustomer(EMPTY_CUSTOMER);
    setStep('confirmed');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#111827]/40"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-drawer-in flex h-full w-full max-w-[460px] flex-col bg-white shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-[#E5E7EB] px-6 py-4">
          <div className="flex items-center gap-3">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('bag')}
                aria-label="Back to shopping bag"
                className="flex h-8 w-8 items-center justify-center rounded-md text-[#525866] hover:bg-[#F1F2F4] hover:text-[#111827]"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
            <h2 className="text-base font-semibold text-[#111827]">
              {step === 'bag' && `Shopping Bag (${detailedItems.reduce((s, i) => s + i.quantity, 0)})`}
              {step === 'checkout' && 'Checkout Details'}
              {step === 'confirmed' && 'Order Confirmed'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="flex h-9 w-9 items-center justify-center rounded-md text-[#525866] transition-colors hover:bg-[#F1F2F4] hover:text-[#111827]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        {step === 'confirmed' && confirmedOrder ? (
          <div className="flex flex-1 flex-col overflow-y-auto px-6 py-8">
            <div className="flex items-center gap-3 text-[#0F4C81]">
              <CheckCircle2 className="h-7 w-7 stroke-[1.75]" aria-hidden="true" />
              <div>
                <p className="text-xs font-medium text-[#525866]">
                  Order #{confirmedOrder.id} Confirmed
                </p>
                <h3 className="font-display text-2xl font-medium text-[#111827]">
                  Thank you, {confirmedOrder.customer.fullName.split(' ')[0]}.
                </h3>
              </div>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#525866]">
              Your order is recorded and marked as{' '}
              <span className="font-medium text-[#111827]">
                Preparing Shipment
              </span>
              . We have saved your receipt and will contact you shortly to confirm delivery.
            </p>

            <div className="mt-6 rounded-lg border border-[#E5E7EB] bg-[#FAFAFA] p-4 text-sm">
              <div className="flex justify-between py-1">
                <span className="text-[#525866]">Payment Method</span>
                <span className="font-medium text-[#111827]">
                  {confirmedOrder.paymentMethod === 'cod'
                    ? 'Cash on Delivery'
                    : 'Direct Bank Transfer'}
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-[#525866]">Deliver to</span>
                <span className="max-w-[60%] text-right font-medium text-[#111827]">
                  {confirmedOrder.customer.address}, {confirmedOrder.customer.city}
                </span>
              </div>
              <div className="mt-3 border-t border-[#E5E7EB] pt-3 space-y-2">
                {confirmedOrder.items.map((item) => (
                  <div
                    key={`${item.productId}-${item.variant}`}
                    className="flex justify-between gap-3 text-xs"
                  >
                    <span className="text-[#525866]">
                      {item.quantity} × {item.name} ({item.variant})
                    </span>
                    <span className="tabular-nums font-medium text-[#111827]">
                      {formatMoney(item.price * item.quantity, settings.currencySymbol)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex justify-between border-t border-[#E5E7EB] pt-3 text-sm font-semibold text-[#111827]">
                <span>Total Due</span>
                <span className="tabular-nums">
                  {formatMoney(confirmedOrder.total, settings.currencySymbol)}
                </span>
              </div>
            </div>

            {confirmedOrder.paymentMethod === 'bank_transfer' && (
              <p className="mt-4 text-xs leading-relaxed text-[#525866]">
                Include reference <strong className="text-[#111827]">{confirmedOrder.id}</strong> with your transfer. We dispatch once payment clears.
              </p>
            )}

            <button
              type="button"
              onClick={onClose}
              className="mt-8 min-h-[44px] w-full rounded-md bg-[#111827] px-5 text-sm font-medium text-white transition-colors hover:bg-[#0F4C81]"
            >
              Continue Shopping
            </button>
          </div>
        ) : step === 'checkout' ? (
          <form
            onSubmit={handleCheckoutSubmit}
            className="flex flex-1 flex-col overflow-hidden"
          >
            <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
              {errorMessage && (
                <p
                  role="alert"
                  className="rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
                >
                  {errorMessage}
                </p>
              )}

              <div>
                <label htmlFor="chk-name" className="block text-xs font-medium text-[#111827]">
                  Full Name *
                </label>
                <input
                  id="chk-name"
                  type="text"
                  required
                  value={customer.fullName}
                  onChange={(e) => setCustomer({ ...customer, fullName: e.target.value })}
                  placeholder="Alex Morgan"
                  className="mt-1.5 min-h-[42px] w-full rounded-md border border-[#E5E7EB] px-3 text-sm text-[#111827] focus:border-[#0F4C81] focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/15"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="chk-phone" className="block text-xs font-medium text-[#111827]">
                    Phone Number *
                  </label>
                  <input
                    id="chk-phone"
                    type="tel"
                    required
                    value={customer.phone}
                    onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                    placeholder="+1 555 019 2834"
                    className="mt-1.5 min-h-[42px] w-full rounded-md border border-[#E5E7EB] px-3 text-sm text-[#111827] focus:border-[#0F4C81] focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/15"
                  />
                </div>
                <div>
                  <label htmlFor="chk-email" className="block text-xs font-medium text-[#111827]">
                    Email (optional)
                  </label>
                  <input
                    id="chk-email"
                    type="email"
                    value={customer.email}
                    onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
                    placeholder="you@example.com"
                    className="mt-1.5 min-h-[42px] w-full rounded-md border border-[#E5E7EB] px-3 text-sm text-[#111827] focus:border-[#0F4C81] focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/15"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="chk-address" className="block text-xs font-medium text-[#111827]">
                  Street Address *
                </label>
                <input
                  id="chk-address"
                  type="text"
                  required
                  value={customer.address}
                  onChange={(e) => setCustomer({ ...customer, address: e.target.value })}
                  placeholder="House / Street / Apartment"
                  className="mt-1.5 min-h-[42px] w-full rounded-md border border-[#E5E7EB] px-3 text-sm text-[#111827] focus:border-[#0F4C81] focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/15"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="chk-city" className="block text-xs font-medium text-[#111827]">
                    City *
                  </label>
                  <input
                    id="chk-city"
                    type="text"
                    required
                    value={customer.city}
                    onChange={(e) => setCustomer({ ...customer, city: e.target.value })}
                    placeholder="City"
                    className="mt-1.5 min-h-[42px] w-full rounded-md border border-[#E5E7EB] px-3 text-sm text-[#111827] focus:border-[#0F4C81] focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/15"
                  />
                </div>
                <div>
                  <label htmlFor="chk-postal" className="block text-xs font-medium text-[#111827]">
                    Postal Code
                  </label>
                  <input
                    id="chk-postal"
                    type="text"
                    value={customer.postalCode}
                    onChange={(e) => setCustomer({ ...customer, postalCode: e.target.value })}
                    placeholder="10001"
                    className="mt-1.5 min-h-[42px] w-full rounded-md border border-[#E5E7EB] px-3 text-sm text-[#111827] focus:border-[#0F4C81] focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/15"
                  />
                </div>
              </div>

              <div className="pt-2">
                <p className="text-xs font-medium text-[#111827]">
                  Payment Method
                </p>
                <div className="mt-2.5 grid grid-cols-1 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cod')}
                    className={`flex flex-col items-start rounded-md border px-4 py-3 text-left transition-colors ${
                      paymentMethod === 'cod'
                        ? 'border-[#0F4C81] bg-[#0F4C81]/5'
                        : 'border-[#E5E7EB] bg-white hover:border-[#9CA3AF]'
                    }`}
                  >
                    <span className="text-sm font-medium text-[#111827]">
                      Cash on Delivery (COD)
                    </span>
                    <span className="mt-0.5 text-xs text-[#525866]">
                      Pay when your package arrives at your door.
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('bank_transfer')}
                    className={`flex flex-col items-start rounded-md border px-4 py-3 text-left transition-colors ${
                      paymentMethod === 'bank_transfer'
                        ? 'border-[#0F4C81] bg-[#0F4C81]/5'
                        : 'border-[#E5E7EB] bg-white hover:border-[#9CA3AF]'
                    }`}
                  >
                    <span className="text-sm font-medium text-[#111827]">
                      Direct Bank Transfer
                    </span>
                    <span className="mt-0.5 text-xs text-[#525866]">
                      Receive an order reference invoice with no card fees.
                    </span>
                  </button>
                </div>
              </div>
            </div>

            <div className="border-t border-[#E5E7EB] bg-[#FAFAFA] px-6 py-4">
              <div className="flex justify-between text-xs text-[#525866]">
                <span>Subtotal</span>
                <span className="tabular-nums">
                  {formatMoney(subtotal, settings.currencySymbol)}
                </span>
              </div>
              <div className="mt-1.5 flex justify-between text-xs text-[#525866]">
                <span>Shipping</span>
                <span className="tabular-nums">
                  {shipping === 0
                    ? 'Free'
                    : formatMoney(shipping, settings.currencySymbol)}
                </span>
              </div>
              <div className="mt-3 flex justify-between border-t border-[#E5E7EB] pt-3 text-sm font-semibold text-[#111827]">
                <span>Total</span>
                <span className="tabular-nums">
                  {formatMoney(total, settings.currencySymbol)}
                </span>
              </div>
              <button
                type="submit"
                className="mt-4 min-h-[44px] w-full rounded-md bg-[#0F4C81] px-5 text-sm font-medium text-white transition-colors hover:bg-[#0B3A63]"
              >
                Place Order ({formatMoney(total, settings.currencySymbol)})
              </button>
            </div>
          </form>
        ) : detailedItems.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
            <ShoppingBag className="h-10 w-10 stroke-[1.25] text-[#9CA3AF]" aria-hidden="true" />
            <p className="mt-4 text-base font-medium text-[#111827]">
              Your bag is empty
            </p>
            <p className="mt-1 max-w-[30ch] text-sm text-[#525866]">
              Explore the collection and add everyday pieces to get started.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 min-h-[42px] rounded-md bg-[#111827] px-5 text-sm font-medium text-white transition-colors hover:bg-[#0F4C81]"
            >
              Browse Products
            </button>
          </div>
        ) : (
          <>
            {/* Free shipping indicator */}
            <div className="border-b border-[#E5E7EB] bg-[#FAFAFA] px-6 py-3">
              <p className="text-xs text-[#525866]">
                {remainingForFree === 0 ? (
                  <span className="font-medium text-[#0F4C81]">
                    You unlocked free standard shipping.
                  </span>
                ) : (
                  <>
                    Add{' '}
                    <span className="font-semibold tabular-nums text-[#111827]">
                      {formatMoney(remainingForFree, settings.currencySymbol)}
                    </span>{' '}
                    more for free shipping.
                  </>
                )}
              </p>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E5E7EB]">
                <div
                  className="h-full rounded-full bg-[#0F4C81] transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            {/* Itemized list */}
            <ul className="flex-1 divide-y divide-[#E5E7EB] overflow-y-auto px-6">
              {detailedItems.map((item) => (
                <li
                  key={`${item.productId}-${item.variant}`}
                  className="flex gap-4 py-4"
                >
                  <div className="h-20 w-24 shrink-0 overflow-hidden rounded-md bg-[#F1F2F4]">
                    <SmartImage
                      src={item.product.image}
                      alt={item.product.name}
                      fallbackTitle={item.product.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-medium text-[#111827]">
                          {item.product.name}
                        </h3>
                        <p className="mt-0.5 text-xs text-[#525866]">
                          {item.variant}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.productId, item.variant)}
                        aria-label={`Remove ${item.product.name}`}
                        className="flex h-7 w-7 items-center justify-center text-[#6B7280] hover:text-[#111827]"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="mt-auto flex items-center justify-between pt-2">
                      <div className="inline-flex items-center rounded border border-[#E5E7EB]">
                        <button
                          type="button"
                          aria-label={`Decrease quantity for ${item.product.name}`}
                          onClick={() =>
                            onUpdateQuantity(item.productId, item.variant, -1)
                          }
                          className="flex h-7 w-7 items-center justify-center text-[#525866] hover:text-[#111827]"
                        >
                          <Minus className="h-3 w-3" aria-hidden="true" />
                        </button>
                        <span className="w-6 text-center text-xs font-medium tabular-nums text-[#111827]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase quantity for ${item.product.name}`}
                          disabled={item.quantity >= item.product.stock}
                          onClick={() =>
                            onUpdateQuantity(item.productId, item.variant, 1)
                          }
                          className="flex h-7 w-7 items-center justify-center text-[#525866] hover:text-[#111827] disabled:opacity-40"
                        >
                          <Plus className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </div>

                      <span className="text-sm font-semibold tabular-nums text-[#111827]">
                        {formatMoney(
                          item.product.price * item.quantity,
                          settings.currencySymbol
                        )}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            {/* Subtotal Footer */}
            <div className="border-t border-[#E5E7EB] bg-[#FAFAFA] px-6 py-4">
              <div className="flex justify-between text-sm text-[#525866]">
                <span>Subtotal</span>
                <span className="font-medium tabular-nums text-[#111827]">
                  {formatMoney(subtotal, settings.currencySymbol)}
                </span>
              </div>
              <div className="mt-1.5 flex justify-between text-sm text-[#525866]">
                <span>Shipping</span>
                <span className="tabular-nums text-[#111827]">
                  {shipping === 0
                    ? 'Free'
                    : formatMoney(shipping, settings.currencySymbol)}
                </span>
              </div>
              <div className="mt-3 flex justify-between border-t border-[#E5E7EB] pt-3 text-base font-semibold text-[#111827]">
                <span>Estimated Total</span>
                <span className="tabular-nums">
                  {formatMoney(total, settings.currencySymbol)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="mt-4 min-h-[44px] w-full rounded-md bg-[#0F4C81] px-5 text-sm font-medium text-white transition-colors hover:bg-[#0B3A63]"
              >
                Proceed to Checkout
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
