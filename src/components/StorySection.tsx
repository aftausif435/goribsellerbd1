import { formatMoney } from '../utils/format';

interface StorySectionProps {
  storeName: string;
  currencySymbol: string;
  freeShippingThreshold: number;
  storyTitle?: string;
  storyBody?: string;
  onShopClick: () => void;
}

export function StorySection({
  storeName,
  currencySymbol,
  freeShippingThreshold,
  storyTitle,
  storyBody,
  onShopClick,
}: StorySectionProps) {
  return (
    <section id="story" className="border-t border-[#E5E7EB] bg-white">
      <div className="mx-auto max-w-[1200px] px-5 py-16 sm:px-8 sm:py-20">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <p className="text-xs font-medium tracking-[0.04em] text-[#525866]">
              About {storeName}
            </p>
            <h2
              className="mt-3 font-display text-3xl font-medium leading-[1.15] tracking-[-0.02em] text-[#111827] sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              {storyTitle || 'Built for fewer, better things in everyday spaces.'}
            </h2>
          </div>

          <div className="lg:col-span-7">
            <p className="max-w-[62ch] text-[15px] leading-[1.75] text-[#525866] sm:text-base">
              {storyBody ||
                'We partner with small workshops to bring honest materials—brushed aluminum, high-fired stoneware, waxed cotton canvas, and extra-fine merino wool—directly to your doorstep without retail markups or seasonal noise. Every piece is made to handle daily use and age quietly over time.'}
            </p>
            <button
              type="button"
              onClick={onShopClick}
              className="mt-6 inline-flex min-h-[40px] items-center text-sm font-medium text-[#0F4C81] underline decoration-[#0F4C81]/30 underline-offset-4 transition-colors hover:decoration-[#0F4C81] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C81]"
            >
              Explore the full collection
            </button>
          </div>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-8 border-t border-[#E5E7EB] pt-10 md:grid-cols-3">
          <div>
            <h3 className="text-sm font-semibold text-[#111827]">
              01. Transparent Shipping
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#525866]">
              Orders over{' '}
              <span className="tabular-nums font-medium text-[#111827]">
                {formatMoney(freeShippingThreshold, currencySymbol)}
              </span>{' '}
              ship free with tracked standard delivery. Everything dispatches
              within two business days.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#111827]">
              02. Simple Checkout
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#525866]">
              No mandatory account walls. Place orders quickly with Cash on
              Delivery or Direct Bank Transfer and immediately receive an
              itemized order receipt.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#111827]">
              03. 30-Day Easy Returns
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#525866]">
              Unused pieces in original packaging can be returned or exchanged
              within 30 days of delivery with straightforward support.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
