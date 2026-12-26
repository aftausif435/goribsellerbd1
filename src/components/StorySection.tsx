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
    <section id="story" className="border-t border-[#1F2D4A] bg-[#111A2E]">
      <div className="mx-auto max-w-[1200px] px-5 py-16 sm:px-8 sm:py-20">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold tracking-[0.04em] text-[#F59E0B]">
              About {storeName}
            </p>
            <h2
              className="mt-3 font-display text-3xl font-bold leading-[1.12] tracking-[-0.02em] text-[#F8FAFC] sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              {storyTitle || 'Safe in-game trades built for Blox Fruits players.'}
            </h2>
          </div>

          <div className="lg:col-span-7">
            <p className="max-w-[62ch] text-[15px] leading-[1.75] text-[#94A3B8] sm:text-base">
              {storyBody ||
                'Every order is tracked from checkout to handoff in Second Sea or Third Sea. Drop your contact info during checkout, receive your instant order receipt, and join our private server to claim your permanent gift, physical fruit trade, or raid carry with zero guesswork.'}
            </p>
            <button
              type="button"
              onClick={onShopClick}
              className="mt-6 inline-flex min-h-[40px] items-center text-sm font-semibold text-[#F59E0B] underline decoration-[#F59E0B]/40 underline-offset-4 transition-colors hover:decoration-[#F59E0B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B]"
            >
              View available fruits &amp; passes
            </button>
          </div>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-8 border-t border-[#1F2D4A] pt-10 md:grid-cols-3">
          <div>
            <h3 className="font-display text-base font-semibold text-[#F8FAFC]">
              01. Fast Server Handoff
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#94A3B8]">
              Orders over{' '}
              <span className="tabular-nums font-semibold text-[#F8FAFC]">
                {formatMoney(freeShippingThreshold, currencySymbol)}
              </span>{' '}
              qualify for priority trade queue and bonus raid carry support in
              Second Sea or Third Sea.
            </p>
          </div>

          <div>
            <h3 className="font-display text-base font-semibold text-[#F8FAFC]">
              02. Simple Order Checkout
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#94A3B8]">
              No account signup wall. Enter your Roblox username in the address
              line, pick your payment method, and receive an instant receipt
              number.
            </p>
          </div>

          <div>
            <h3 className="font-display text-base font-semibold text-[#F8FAFC]">
              03. Verified Trade Guarantee
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#94A3B8]">
              Every permanent fruit gift and physical trade is completed inside
              a private server so your drop stays fast, private, and protected.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
