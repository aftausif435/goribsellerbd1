import { Heart, Plus } from 'lucide-react';
import { Product } from '../types/store';
import { formatMoney } from '../utils/format';
import { SmartImage } from './SmartImage';

interface ProductCardProps {
  product: Product;
  currencySymbol: string;
  isSaved: boolean;
  onSelect: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
  onToggleSave: (productId: string) => void;
}

export function ProductCard({
  product,
  currencySymbol,
  isSaved,
  onSelect,
  onQuickAdd,
  onToggleSave,
}: ProductCardProps) {
  const outOfStock = product.stock <= 0;

  return (
    <article className="group flex flex-col rounded-xl border border-[#1F2D4A] bg-[#111A2E] p-3.5 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-[#334B75]">
      {/* Image Container — uniform 4:3 aspect ratio across all cards */}
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-[#141E33]">
        <button
          type="button"
          onClick={() => onSelect(product)}
          className="block h-full w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B]"
          aria-label={`View details for ${product.name}`}
        >
          <SmartImage
            src={product.image}
            alt={product.name}
            fallbackTitle={product.name}
            className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.04]"
          />
        </button>

        {/* Save button */}
        <button
          type="button"
          onClick={() => onToggleSave(product.id)}
          aria-label={
            isSaved
              ? `Remove ${product.name} from saved items`
              : `Save ${product.name}`
          }
          aria-pressed={isSaved}
          className={`absolute top-2.5 right-2.5 flex h-9 w-9 items-center justify-center rounded-full border border-[#1F2D4A] bg-[#0B1120]/85 backdrop-blur-sm transition-colors hover:border-[#F59E0B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B] ${
            isSaved ? 'text-[#F59E0B]' : 'text-[#94A3B8] hover:text-[#F8FAFC]'
          }`}
        >
          <Heart
            className="h-4 w-4 stroke-[1.75]"
            fill={isSaved ? 'currentColor' : 'none'}
            aria-hidden="true"
          />
        </button>
      </div>

      {/* Product Metadata — unboxed text with typographic separators */}
      <div className="mt-3.5 flex flex-1 flex-col px-0.5">
        <div className="flex items-center justify-between gap-2 text-xs text-[#94A3B8]">
          <p className="truncate">
            <span>{product.category}</span>
            {product.badge && (
              <>
                <span className="mx-1.5" aria-hidden="true">·</span>
                <span className="font-semibold text-[#F59E0B]">
                  {product.badge}
                </span>
              </>
            )}
          </p>
          <span className="shrink-0 tabular-nums">
            {outOfStock ? 'Out of stock' : `${product.stock} in stock`}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onSelect(product)}
          className="mt-1.5 text-left font-display text-lg font-semibold leading-snug text-[#F8FAFC] hover:text-[#F59E0B] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B]"
        >
          {product.name}
        </button>

        <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-[#94A3B8]">
          {product.shortDescription}
        </p>

        {/* Baseline-aligned price & quick add */}
        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <div className="flex items-baseline gap-2 tabular-nums">
            <span className="font-display text-base font-bold text-[#F8FAFC]">
              {formatMoney(product.price, currencySymbol)}
            </span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="text-xs text-[#64748B] line-through">
                {formatMoney(product.compareAtPrice, currencySymbol)}
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={outOfStock}
            onClick={() => onQuickAdd(product)}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#2A3B5E] bg-[#141E33] px-3.5 py-1.5 text-xs font-semibold text-[#F8FAFC] transition-colors hover:border-[#F59E0B] hover:bg-[#F59E0B] hover:text-[#0B1120] disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B]"
          >
            <Plus className="h-3.5 w-3.5 stroke-[2.25]" aria-hidden="true" />
            {outOfStock ? 'Sold Out' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </article>
  );
}
