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
      setErrorMessage('Please enter your name, phone, Roblox username, and city.');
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
      className="fixed inset-0 z-50 flex justify-end bg-[#030712]/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-drawer-in flex h-full w-full max-w-[460px] flex-col border-l border-[#1F2D4A] bg-[#111A2E] text-[#F8FAFC] shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-[#1F2D4A] px-6 py-4">
          <div className="flex items-center gap-3">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('bag')}
                aria-label="Back to cart"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#94A3B8] hover:bg-[#141E33] hover:text-[#F8FAFC]"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
            <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
              {step === 'bag' && `Your Cart (${detailedItems.reduce((s, i) => s + i.quantity, 0)})`}
              {step === 'checkout' && 'Trade & Order Details'}
              {step === 'confirmed' && 'Order Confirmed'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#94A3B8] transition-colors hover:bg-[#141E33] hover:text-[#F8FAFC]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        {step === 'confirmed' && confirmedOrder ? (
          <div className="flex flex-1 flex-col overflow-y-auto px-6 py-8">
            <div className="flex items-center gap-3 text-[#F59E0B]">
              <CheckCircle2 className="h-7 w-7 stroke-[1.75]" aria-hidden="true" />
              <div>
                <p className="text-xs font-medium text-[#94A3B8]">
                  Order #{confirmedOrder.id} Confirmed
                </p>
                <h3 className="font-display text-2xl font-bold text-[#F8FAFC]">
                  Ready to trade, {confirmedOrder.customer.fullName.split(' ')[0]}.
                </h3>
              </div>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#94A3B8]">
              Your order is queued and marked as{' '}
              <span className="font-semibold text-[#F8FAFC]">
                Preparing Trade
              </span>
              . Keep your receipt handy — we will reach out to share our private
              server link and complete your handoff.
            </p>

            <div className="mt-6 rounded-xl border border-[#1F2D4A] bg-[#0B1120] p-4 text-sm">
              <div className="flex justify-between py-1">
                <span className="text-[#94A3B8]">Payment Method</span>
                <span className="font-medium text-[#F8FAFC]">
                  {confirmedOrder.paymentMethod === 'cod'
                    ? 'Cash on Delivery / Manual'
                    : 'Direct Bank Transfer'}
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-[#94A3B8]">Roblox / Sea Info</span>
                <span className="max-w-[60%] text-right font-medium text-[#F8FAFC]">
                  {confirmedOrder.customer.address}, {confirmedOrder.customer.city}
                </span>
              </div>
              <div className="mt-3 border-t border-[#1F2D4A] pt-3 space-y-2">
                {confirmedOrder.items.map((item) => (
                  <div
                    key={`${item.productId}-${item.variant}`}
                    className="flex justify-between gap-3 text-xs"
                  >
                    <span className="text-[#94A3B8]">
                      {item.quantity} × {item.name} ({item.variant})
                    </span>
                    <span className="tabular-nums font-medium text-[#F8FAFC]">
                      {formatMoney(item.price * item.quantity, settings.currencySymbol)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex justify-between border-t border-[#1F2D4A] pt-3 text-sm font-semibold text-[#F8FAFC]">
                <span>Total Due</span>
                <span className="tabular-nums text-[#F59E0B]">
                  {formatMoney(confirmedOrder.total, settings.currencySymbol)}
                </span>
              </div>
            </div>

            {confirmedOrder.paymentMethod === 'bank_transfer' && (
              <p className="mt-4 text-xs leading-relaxed text-[#94A3B8]">
                Include reference <strong className="text-[#F8FAFC]">{confirmedOrder.id}</strong> with your transfer. Your trade starts once payment confirms.
              </p>
            )}

            <button
              type="button"
              onClick={onClose}
              className="mt-8 min-h-[44px] w-full rounded-lg bg-[#F59E0B] px-5 text-sm font-semibold text-[#0B1120] transition-colors hover:bg-[#D97706]"
            >
              Back to Shop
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
                  className="rounded-lg border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-200"
                >
                  {errorMessage}
                </p>
              )}

              <div>
                <label htmlFor="chk-name" className="block text-xs font-medium text-[#F8FAFC]">
                  Full Name *
                </label>
                <input
                  id="chk-name"
                  type="text"
                  required
                  value={customer.fullName}
                  onChange={(e) => setCustomer({ ...customer, fullName: e.target.value })}
                  placeholder="Rafiq Hasan"
                  className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[#1F2D4A] bg-[#0B1120] px-3 text-sm text-[#F8FAFC] placeholder:text-[#64748B] focus:border-[#F59E0B] focus:outline-none focus:ring-2 focus:ring-[#F59E0B]/20"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="chk-phone" className="block text-xs font-medium text-[#F8FAFC]">
                    Phone / WhatsApp *
                  </label>
                  <input
                    id="chk-phone"
                    type="tel"
                    required
                    value={customer.phone}
                    onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                    placeholder="+880 17XX XXXXXX"
                    className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[#1F2D4A] bg-[#0B1120] px-3 text-sm text-[#F8FAFC] placeholder:text-[#64748B] focus:border-[#F59E0B] focus:outline-none focus:ring-2 focus:ring-[#F59E0B]/20"
                  />
                </div>
                <div>
                  <label htmlFor="chk-email" className="block text-xs font-medium text-[#F8FAFC]">
                    Email (optional)
                  </label>
                  <input
                    id="chk-email"
                    type="email"
                    value={customer.email}
                    onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
                    placeholder="player@example.com"
                    className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[#1F2D4A] bg-[#0B1120] px-3 text-sm text-[#F8FAFC] placeholder:text-[#64748B] focus:border-[#F59E0B] focus:outline-none focus:ring-2 focus:ring-[#F59E0B]/20"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="chk-address" className="block text-xs font-medium text-[#F8FAFC]">
                  Roblox Username &amp; Sea (2nd / 3rd) *
                </label>
                <input
                  id="chk-address"
                  type="text"
                  required
                  value={customer.address}
                  onChange={(e) => setCustomer({ ...customer, address: e.target.value })}
                  placeholder="@YourRobloxID · Sea 3"
                  className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[#1F2D4A] bg-[#0B1120] px-3 text-sm text-[#F8FAFC] placeholder:text-[#64748B] focus:border-[#F59E0B] focus:outline-none focus:ring-2 focus:ring-[#F59E0B]/20"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="chk-city" className="block text-xs font-medium text-[#F8FAFC]">
                    City / Region *
                  </label>
                  <input
                    id="chk-city"
                    type="text"
                    required
                    value={customer.city}
                    onChange={(e) => setCustomer({ ...customer, city: e.target.value })}
                    placeholder="Dhaka"
                    className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[#1F2D4A] bg-[#0B1120] px-3 text-sm text-[#F8FAFC] placeholder:text-[#64748B] focus:border-[#F59E0B] focus:outline-none focus:ring-2 focus:ring-[#F59E0B]/20"
                  />
                </div>
                <div>
                  <label htmlFor="chk-postal" className="block text-xs font-medium text-[#F8FAFC]">
                    Discord / Note
                  </label>
                  <input
                    id="chk-postal"
                    type="text"
                    value={customer.postalCode}
                    onChange={(e) => setCustomer({ ...customer, postalCode: e.target.value })}
                    placeholder="Optional"
                    className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[#1F2D4A] bg-[#0B1120] px-3 text-sm text-[#F8FAFC] placeholder:text-[#64748B] focus:border-[#F59E0B] focus:outline-none focus:ring-2 focus:ring-[#F59E0B]/20"
                  />
                </div>
              </div>

              <div className="pt-2">
                <p className="text-xs font-semibold text-[#F8FAFC]">
                  Payment Method
                </p>
                <div className="mt-2.5 grid grid-cols-1 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cod')}
                    className={`flex flex-col items-start rounded-lg border px-4 py-3 text-left transition-colors ${
                      paymentMethod === 'cod'
                        ? 'border-[#F59E0B] bg-[#F59E0B]/10'
                        : 'border-[#1F2D4A] bg-[#0B1120] hover:border-[#334B75]'
                    }`}
                  >
                    <span className="text-sm font-semibold text-[#F8FAFC]">
                      Pay on Confirmation (COD / Manual)
                    </span>
                    <span className="mt-0.5 text-xs text-[#94A3B8]">
                      Confirm your trade slot first, then settle via agreed method.
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('bank_transfer')}
                    className={`flex flex-col items-start rounded-lg border px-4 py-3 text-left transition-colors ${
                      paymentMethod === 'bank_transfer'
                        ? 'border-[#F59E0B] bg-[#F59E0B]/10'
                        : 'border-[#1F2D4A] bg-[#0B1120] hover:border-[#334B75]'
                    }`}
                  >
                    <span className="text-sm font-semibold text-[#F8FAFC]">
                      Direct Bank Transfer
                    </span>
                    <span className="mt-0.5 text-xs text-[#94A3B8]">
                      Receive an order reference invoice with zero extra fees.
                    </span>
                  </button>
                </div>
              </div>
            </div>

            <div className="border-t border-[#1F2D4A] bg-[#0B1120] px-6 py-4">
              <div className="flex justify-between text-xs text-[#94A3B8]">
                <span>Subtotal</span>
                <span className="tabular-nums">
                  {formatMoney(subtotal, settings.currencySymbol)}
                </span>
              </div>
              <div className="mt-1.5 flex justify-between text-xs text-[#94A3B8]">
                <span>Trade Fee</span>
                <span className="tabular-nums">
                  {shipping === 0
                    ? 'Free'
                    : formatMoney(shipping, settings.currencySymbol)}
                </span>
              </div>
              <div className="mt-3 flex justify-between border-t border-[#1F2D4A] pt-3 text-sm font-semibold text-[#F8FAFC]">
                <span>Total</span>
                <span className="tabular-nums text-[#F59E0B]">
                  {formatMoney(total, settings.currencySymbol)}
                </span>
              </div>
              <button
                type="submit"
                className="mt-4 min-h-[44px] w-full rounded-lg bg-[#F59E0B] px-5 text-sm font-semibold text-[#0B1120] transition-colors hover:bg-[#D97706]"
              >
                Place Order ({formatMoney(total, settings.currencySymbol)})
              </button>
            </div>
          </form>
        ) : detailedItems.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
            <ShoppingBag className="h-10 w-10 stroke-[1.25] text-[#475569]" aria-hidden="true" />
            <p className="mt-4 font-display text-lg font-semibold text-[#F8FAFC]">
              Your cart is empty
            </p>
            <p className="mt-1 max-w-[30ch] text-sm text-[#94A3B8]">
              Pick a mythical fruit, gamepass, or raid carry to get started.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 min-h-[42px] rounded-lg bg-[#F59E0B] px-5 text-sm font-semibold text-[#0B1120] transition-colors hover:bg-[#D97706]"
            >
              Browse Fruits
            </button>
          </div>
        ) : (
          <>
            {/* Priority trade indicator */}
            <div className="border-b border-[#1F2D4A] bg-[#0B1120] px-6 py-3">
              <p className="text-xs text-[#94A3B8]">
                {remainingForFree === 0 ? (
                  <span className="font-semibold text-[#F59E0B]">
                    Priority trade queue unlocked.
                  </span>
                ) : (
                  <>
                    Add{' '}
                    <span className="font-semibold tabular-nums text-[#F8FAFC]">
                      {formatMoney(remainingForFree, settings.currencySymbol)}
                    </span>{' '}
                    more for priority trade &amp; bonus carry.
                  </>
                )}
              </p>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#1F2D4A]">
                <div
                  className="h-full rounded-full bg-[#F59E0B] transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            {/* Itemized list */}
            <ul className="flex-1 divide-y divide-[#1F2D4A] overflow-y-auto px-6">
              {detailedItems.map((item) => (
                <li
                  key={`${item.productId}-${item.variant}`}
                  className="flex gap-4 py-4"
                >
                  <div className="h-20 w-24 shrink-0 overflow-hidden rounded-lg border border-[#1F2D4A] bg-[#141E33]">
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
                        <h3 className="font-display text-sm font-semibold text-[#F8FAFC]">
                          {item.product.name}
                        </h3>
                        <p className="mt-0.5 text-xs text-[#94A3B8]">
                          {item.variant}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.productId, item.variant)}
                        aria-label={`Remove ${item.product.name}`}
                        className="flex h-7 w-7 items-center justify-center text-[#64748B] hover:text-[#F8FAFC]"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="mt-auto flex items-center justify-between pt-2">
                      <div className="inline-flex items-center rounded-md border border-[#1F2D4A] bg-[#0B1120]">
                        <button
                          type="button"
                          aria-label={`Decrease quantity for ${item.product.name}`}
                          onClick={() =>
                            onUpdateQuantity(item.productId, item.variant, -1)
                          }
                          className="flex h-7 w-7 items-center justify-center text-[#94A3B8] hover:text-[#F8FAFC]"
                        >
                          <Minus className="h-3 w-3" aria-hidden="true" />
                        </button>
                        <span className="w-6 text-center text-xs font-semibold tabular-nums text-[#F8FAFC]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase quantity for ${item.product.name}`}
                          disabled={item.quantity >= item.product.stock}
                          onClick={() =>
                            onUpdateQuantity(item.productId, item.variant, 1)
                          }
                          className="flex h-7 w-7 items-center justify-center text-[#94A3B8] hover:text-[#F8FAFC] disabled:opacity-40"
                        >
                          <Plus className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </div>

                      <span className="font-display text-sm font-bold tabular-nums text-[#F8FAFC]">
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
            <div className="border-t border-[#1F2D4A] bg-[#0B1120] px-6 py-4">
              <div className="flex justify-between text-sm text-[#94A3B8]">
                <span>Subtotal</span>
                <span className="font-medium tabular-nums text-[#F8FAFC]">
                  {formatMoney(subtotal, settings.currencySymbol)}
                </span>
              </div>
              <div className="mt-1.5 flex justify-between text-sm text-[#94A3B8]">
                <span>Trade Fee</span>
                <span className="tabular-nums text-[#F8FAFC]">
                  {shipping === 0
                    ? 'Free'
                    : formatMoney(shipping, settings.currencySymbol)}
                </span>
              </div>
              <div className="mt-3 flex justify-between border-t border-[#1F2D4A] pt-3 text-base font-semibold text-[#F8FAFC]">
                <span>Estimated Total</span>
                <span className="tabular-nums text-[#F59E0B]">
                  {formatMoney(total, settings.currencySymbol)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="mt-4 min-h-[44px] w-full rounded-lg bg-[#F59E0B] px-5 text-sm font-semibold text-[#0B1120] transition-colors hover:bg-[#D97706]"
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
