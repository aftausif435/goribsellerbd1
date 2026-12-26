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
    <article className="group flex flex-col">
      {/* Image Container — uniform 4:3 aspect ratio across all cards */}
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-[#F1F2F4] transition-transform duration-200 ease-out group-hover:-translate-y-0.5">
        <button
          type="button"
          onClick={() => onSelect(product)}
          className="block h-full w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C81]"
          aria-label={`View details for ${product.name}`}
        >
          <SmartImage
            src={product.image}
            alt={product.name}
            fallbackTitle={product.name}
            className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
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
          className={`absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C81] ${
            isSaved ? 'text-[#0F4C81]' : 'text-[#525866]'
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
      <div className="mt-3.5 flex flex-1 flex-col">
        <div className="flex items-center justify-between gap-2 text-xs text-[#525866]">
          <p className="truncate">
            <span>{product.category}</span>
            {product.badge && (
              <>
                <span className="mx-1.5" aria-hidden="true">·</span>
                <span className="text-[#0F4C81] font-medium">
                  {product.badge}
                </span>
              </>
            )}
          </p>
          <span className="shrink-0 tabular-nums">
            {outOfStock ? 'Out of stock' : `${product.stock} left`}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onSelect(product)}
          className="mt-1 text-left text-base font-semibold leading-snug text-[#111827] hover:text-[#0F4C81] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C81]"
        >
          {product.name}
        </button>

        <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-[#525866]">
          {product.shortDescription}
        </p>

        {/* Baseline-aligned price & quick add */}
        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <div className="flex items-baseline gap-2 tabular-nums">
            <span className="text-[15px] font-semibold text-[#111827]">
              {formatMoney(product.price, currencySymbol)}
            </span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="text-xs text-[#6B7280] line-through">
                {formatMoney(product.compareAtPrice, currencySymbol)}
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={outOfStock}
            onClick={() => onQuickAdd(product)}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-[#E5E7EB] bg-white px-3.5 py-1.5 text-xs font-medium text-[#111827] transition-colors hover:border-[#111827] hover:bg-[#111827] hover:text-white disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C81]"
          >
            <Plus className="h-3.5 w-3.5 stroke-[2]" aria-hidden="true" />
            {outOfStock ? 'Sold Out' : 'Add to Bag'}
          </button>
        </div>
      </div>
    </article>
  );
}
