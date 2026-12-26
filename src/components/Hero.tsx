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
        <div
          className={`flex flex-col justify-between py-2 ${
            lead ? 'lg:col-span-5' : 'lg:col-span-8'
          }`}
        >
          <div>
            <p className="text-xs font-semibold tracking-[0.04em] text-[#F59E0B]">
              {eyebrow || 'Roblox Blox Fruits · Verified Stock & Fast Trades'}
            </p>
            <h1
              className="mt-4 font-display font-bold text-[#F8FAFC] leading-[1.05] tracking-[-0.025em]"
              style={{
                fontSize: 'clamp(2.45rem, 4.3vw, 3.75rem)',
                textWrap: 'balance',
              }}
            >
              {title || 'Mythical fruits, gamepasses, and raid gear.'}
            </h1>
            <p className="mt-5 max-w-[44ch] text-[15px] leading-[1.68] text-[#94A3B8] sm:text-base">
              {subtitle ||
                'Stock up on permanent Kitsune, Dragon, Dough, Leopard, and Dark Blade gamepasses. Place your order in seconds and receive your item directly through safe in-game trading.'}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={onShopClick}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-[#F59E0B] px-6 py-2.5 text-sm font-semibold text-[#0B1120] transition-colors hover:bg-[#D97706] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B1120]"
              >
                {buttonText || 'Browse Fruits'}
                <ArrowRight className="h-4 w-4 stroke-[2]" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onStoryClick}
                className="inline-flex min-h-[44px] items-center text-sm font-medium text-[#F8FAFC] underline decoration-[#334155] underline-offset-4 transition-colors hover:decoration-[#F59E0B] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B]"
              >
                How Trading Works
              </button>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-3 gap-4 border-t border-[#1F2D4A] pt-6">
            <div>
              <p className="font-display text-xl font-bold tabular-nums text-[#F8FAFC]">
                15 min
              </p>
              <p className="mt-0.5 text-xs text-[#94A3B8]">Avg. handoff</p>
            </div>
            <div>
              <p className="font-display text-xl font-bold tabular-nums text-[#F8FAFC]">
                Sea 2 / 3
              </p>
              <p className="mt-0.5 text-xs text-[#94A3B8]">Private trades</p>
            </div>
            <div>
              <p className="font-display text-xl font-bold text-[#F8FAFC]">
                Verified
              </p>
              <p className="mt-0.5 text-xs text-[#94A3B8]">Direct gifting</p>
            </div>
          </div>
        </div>

        {/* Right column: Live product artwork showcase (only shown once products are loaded) */}
        {lead && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
            <button
              type="button"
              onClick={() => onSelectProduct(lead)}
              className="group relative flex h-full min-h-[300px] flex-col overflow-hidden rounded-xl border border-[#1F2D4A] bg-[#141E33] text-left transition-colors hover:border-[#F59E0B]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B] sm:col-span-2 lg:col-span-1 lg:min-h-[430px]"
            >
              <SmartImage
                src={lead.image}
                alt={lead.name}
                fallbackTitle={lead.name}
                className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.04]"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B1120]/95 via-[#0B1120]/55 to-transparent px-5 pt-16 pb-4">
                <p className="text-xs font-medium text-[#F59E0B]">
                  {lead.category}
                  <span className="mx-1.5 text-[#94A3B8]" aria-hidden="true">·</span>
                  <span className="tabular-nums text-[#F8FAFC]">
                    {formatMoney(lead.price, currencySymbol)}
                  </span>
                </p>
                <p className="mt-0.5 font-display text-lg font-semibold text-[#F8FAFC]">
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
                  className="group relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-[#1F2D4A] bg-[#141E33] text-left transition-colors hover:border-[#F59E0B]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B] lg:aspect-auto lg:h-full"
                >
                  <SmartImage
                    src={item.image}
                    alt={item.name}
                    fallbackTitle={item.name}
                    className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.04]"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B1120]/95 via-[#0B1120]/50 to-transparent px-4 pt-12 pb-3.5">
                    <p className="text-xs text-[#F59E0B]">
                      {item.category}
                      <span className="mx-1.5 text-[#94A3B8]" aria-hidden="true">·</span>
                      <span className="tabular-nums text-[#F8FAFC]">
                        {formatMoney(item.price, currencySymbol)}
                      </span>
                    </p>
                    <p className="mt-0.5 truncate font-display text-base font-semibold text-[#F8FAFC]">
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
