import { Heart, Minus, Plus, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Product } from '../types/store';
import { formatMoney } from '../utils/format';
import { SmartImage } from './SmartImage';

interface ProductModalProps {
  product: Product | null;
  currencySymbol: string;
  isSaved: boolean;
  onClose: () => void;
  onAddToCart: (product: Product, variant: string, quantity: number) => void;
  onToggleSave: (productId: string) => void;
}

export function ProductModal({
  product,
  currencySymbol,
  isSaved,
  onClose,
  onAddToCart,
  onToggleSave,
}: ProductModalProps) {
  const [selectedVariant, setSelectedVariant] = useState('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (product) {
      setSelectedVariant(product.variants[0] || 'Standard');
      setQuantity(1);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [product, onClose]);

  if (!product) return null;

  const outOfStock = product.stock <= 0;
  const maxQty = Math.max(1, product.stock);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#030712]/75 p-4 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-modal-in relative grid max-h-[90vh] w-full max-w-[920px] grid-cols-1 overflow-y-auto rounded-xl border border-[#1F2D4A] bg-[#111A2E] shadow-2xl md:grid-cols-12 md:overflow-hidden">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute top-3.5 right-3.5 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-[#1F2D4A] bg-[#0B1120]/90 text-[#F8FAFC] transition-colors hover:border-[#F59E0B] hover:text-[#F59E0B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        {/* Left: Product artwork */}
        <div className="aspect-[4/3] bg-[#141E33] md:col-span-6 md:aspect-auto md:h-full">
          <SmartImage
            src={product.image}
            alt={product.name}
            fallbackTitle={product.name}
            className="h-full w-full object-cover"
          />
        </div>

        {/* Right: Contiguous purchase module */}
        <div className="flex flex-col p-6 sm:p-8 md:col-span-6 md:max-h-[90vh] md:overflow-y-auto">
          <p className="text-xs text-[#94A3B8]">
            <span>{product.category}</span>
            <span className="mx-1.5" aria-hidden="true">·</span>
            <span className="tabular-nums">{product.sku}</span>
            {product.badge && (
              <>
                <span className="mx-1.5" aria-hidden="true">·</span>
                <span className="font-semibold text-[#F59E0B]">
                  {product.badge}
                </span>
              </>
            )}
          </p>

          <h2
            id="product-modal-title"
            className="mt-2 font-display text-2xl font-bold leading-tight tracking-[-0.02em] text-[#F8FAFC] sm:text-3xl"
          >
            {product.name}
          </h2>

          <div className="mt-3 flex items-baseline gap-2.5 tabular-nums">
            <span className="font-display text-2xl font-bold text-[#F8FAFC]">
              {formatMoney(product.price, currencySymbol)}
            </span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="text-sm text-[#64748B] line-through">
                {formatMoney(product.compareAtPrice, currencySymbol)}
              </span>
            )}
            <span className="ml-auto text-xs font-medium text-[#94A3B8]">
              {outOfStock ? 'Out of stock' : `${product.stock} in stock`}
            </span>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-[#94A3B8]">
            {product.description}
          </p>

          {/* Variant selector */}
          {product.variants.length > 0 && (
            <div className="mt-6">
              <p className="text-xs font-semibold text-[#F8FAFC]">
                Delivery / Option:{' '}
                <span className="font-normal text-[#94A3B8]">
                  {selectedVariant}
                </span>
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {product.variants.map((variant) => {
                  const active = variant === selectedVariant;
                  return (
                    <button
                      key={variant}
                      type="button"
                      onClick={() => setSelectedVariant(variant)}
                      className={`min-h-[38px] rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B] ${
                        active
                          ? 'border-[#F59E0B] bg-[#F59E0B]/15 text-[#FDE68A]'
                          : 'border-[#1F2D4A] bg-[#0B1120] text-[#CBD5E1] hover:border-[#334B75]'
                      }`}
                    >
                      {variant}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity & Primary Buy Row */}
          <div className="mt-6 flex items-stretch gap-3">
            <div className="inline-flex items-center rounded-lg border border-[#1F2D4A] bg-[#0B1120]">
              <button
                type="button"
                aria-label="Decrease quantity"
                disabled={outOfStock || quantity <= 1}
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="flex h-11 w-10 items-center justify-center text-[#94A3B8] hover:text-[#F8FAFC] disabled:opacity-40"
              >
                <Minus className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <span className="w-8 text-center text-sm font-semibold tabular-nums text-[#F8FAFC]">
                {quantity}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                disabled={outOfStock || quantity >= maxQty}
                onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                className="flex h-11 w-10 items-center justify-center text-[#94A3B8] hover:text-[#F8FAFC] disabled:opacity-40"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <button
              type="button"
              disabled={outOfStock}
              onClick={() => {
                onAddToCart(product, selectedVariant, quantity);
                onClose();
              }}
              className="flex-1 min-h-[44px] rounded-lg bg-[#F59E0B] px-5 text-sm font-semibold text-[#0B1120] transition-colors hover:bg-[#D97706] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#111A2E]"
            >
              {outOfStock
                ? 'Out of Stock'
                : `Add to Cart — ${formatMoney(product.price * quantity, currencySymbol)}`}
            </button>

            <button
              type="button"
              onClick={() => onToggleSave(product.id)}
              aria-label={isSaved ? 'Remove from saved items' : 'Save item'}
              aria-pressed={isSaved}
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B] ${
                isSaved
                  ? 'border-[#F59E0B] bg-[#F59E0B]/15 text-[#F59E0B]'
                  : 'border-[#1F2D4A] bg-[#0B1120] text-[#94A3B8] hover:border-[#F59E0B] hover:text-[#F8FAFC]'
              }`}
            >
              <Heart
                className="h-4 w-4 stroke-[1.75]"
                fill={isSaved ? 'currentColor' : 'none'}
                aria-hidden="true"
              />
            </button>
          </div>

          {/* Specifications */}
          {product.specs.length > 0 && (
            <div className="mt-7 border-t border-[#1F2D4A] pt-5">
              <h3 className="text-xs font-semibold tracking-[0.03em] text-[#F8FAFC]">
                Item Details
              </h3>
              <dl className="mt-3 divide-y divide-[#1F2D4A]/70 text-sm">
                {product.specs.map((spec) => (
                  <div
                    key={spec.label}
                    className="flex items-start justify-between gap-4 py-2"
                  >
                    <dt className="text-[#94A3B8]">{spec.label}</dt>
                    <dd className="text-right font-medium text-[#F8FAFC]">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
