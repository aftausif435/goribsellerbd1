import { ArrowRight } from 'lucide-react';
import { Product } from '../types/store';
import { formatMoney } from '../utils/format';
import { SmartImage } from './SmartImage';

interface HeroProps {
  featuredProducts: Product[];
  currencySymbol: string;
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  buttonText?: string;
  onShopClick: () => void;
  onStoryClick: () => void;
  onSelectProduct: (product: Product) => void;
}

export function Hero({
  featuredProducts,
  currencySymbol,
  eyebrow,
  title,
  subtitle,
  buttonText,
  onShopClick,
  onStoryClick,
  onSelectProduct,
}: HeroProps) {
  const lead = featuredProducts[0];
  const secondary = featuredProducts.slice(1, 3);

  return (
    <section
      id="top"
      className="mx-auto max-w-[1200px] px-5 pt-10 pb-14 sm:px-8 sm:pt-14 sm:pb-20"
    >
      <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left column: Focal copy & primary CTA */}
        <div className="flex flex-col justify-between py-2 lg:col-span-5">
          <div>
            <p className="text-xs font-medium tracking-[0.04em] text-[#525866]">
              {eyebrow || 'Winter Collection · Everyday Home Goods'}
            </p>
            <h1
              className="mt-4 font-display text-[#111827] font-medium leading-[1.08] tracking-[-0.02em]"
              style={{
                fontSize: 'clamp(2.35rem, 4vw, 3.6rem)',
                textWrap: 'balance',
              }}
            >
              {title || 'Quiet, durable objects for daily living.'}
            </h1>
            <p className="mt-5 max-w-[44ch] text-[15px] leading-[1.65] text-[#525866] sm:text-base">
              {subtitle ||
                'Thoughtfully made lighting, stoneware, textiles, and carry essentials designed to outlast trends and earn their place on your desk or table.'}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={onShopClick}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#0F4C81] px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0B3A63] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C81] focus-visible:ring-offset-2"
              >
                {buttonText || 'Shop Collection'}
                <ArrowRight className="h-4 w-4 stroke-[1.75]" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onStoryClick}
                className="inline-flex min-h-[44px] items-center text-sm font-medium text-[#111827] underline decoration-[#D1D5DB] underline-offset-4 transition-colors hover:decoration-[#111827] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C81]"
              >
                Our Craft
              </button>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-3 gap-4 border-t border-[#E5E7EB] pt-6">
            <div>
              <p className="text-lg font-semibold tabular-nums text-[#111827]">
                {featuredProducts.length > 0 ? '48 hr' : '—'}
              </p>
              <p className="mt-0.5 text-xs text-[#525866]">Dispatch window</p>
            </div>
            <div>
              <p className="text-lg font-semibold tabular-nums text-[#111827]">
                30 days
              </p>
              <p className="mt-0.5 text-xs text-[#525866]">Easy returns</p>
            </div>
            <div>
              <p className="text-lg font-semibold text-[#111827]">COD</p>
              <p className="mt-0.5 text-xs text-[#525866]">Pay on delivery</p>
            </div>
          </div>
        </div>

        {/* Right column: Cohesive studio showcase */}
        {lead && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
            <button
              type="button"
              onClick={() => onSelectProduct(lead)}
              className="group relative flex h-full min-h-[300px] flex-col overflow-hidden rounded-lg bg-[#F1F2F4] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C81] sm:col-span-2 lg:col-span-1 lg:min-h-[420px]"
            >
              <SmartImage
                src={lead.image}
                alt={lead.name}
                fallbackTitle={lead.name}
                className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent px-5 pt-14 pb-4">
                <p className="text-xs font-medium text-white/80">
                  {lead.category}
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {formatMoney(lead.price, currencySymbol)}
                  </span>
                </p>
                <p className="mt-0.5 text-base font-medium text-white">
                  {lead.name}
                </p>
              </div>
            </button>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-1 lg:grid-rows-2">
              {secondary.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectProduct(item)}
                  className="group relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-[#F1F2F4] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C81] lg:aspect-auto lg:h-full"
                >
                  <SmartImage
                    src={item.image}
                    alt={item.name}
                    fallbackTitle={item.name}
                    className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent px-4 pt-12 pb-3.5">
                    <p className="text-xs text-white/85">
                      {item.category}
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {formatMoney(item.price, currencySymbol)}
                      </span>
                    </p>
                    <p className="mt-0.5 truncate text-sm font-medium text-white">
                      {item.name}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
