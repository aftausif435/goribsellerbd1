import { ShoppingBag, X } from 'lucide-react';

interface HeaderProps {
  storeName: string;
  cartCount: number;
  showBanner: boolean;
  bannerText: string;
  onDismissBanner: () => void;
  onOpenCart: () => void;
  onNavigateSection: (sectionId: string) => void;
}

export function Header({
  storeName,
  cartCount,
  showBanner,
  bannerText,
  onDismissBanner,
  onOpenCart,
  onNavigateSection,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#1F2D4A] bg-[#0B1120]/95 backdrop-blur-md">
      {showBanner && bannerText.trim().length > 0 && (
        <div className="bg-[#F59E0B] text-[#0B1120]">
          <div className="mx-auto flex h-9 max-w-[1200px] items-center justify-between gap-4 px-5 sm:px-8">
            <p className="truncate text-xs font-semibold tracking-[0.01em] text-[#0B1120]">
              {bannerText}
            </p>
            <button
              type="button"
              onClick={onDismissBanner}
              aria-label="Dismiss announcement"
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded text-[#0B1120]/75 transition-colors hover:bg-[#0B1120]/10 hover:text-[#0B1120] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B1120]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-8 px-5 sm:px-8">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="font-display text-xl font-bold tracking-tight text-[#F8FAFC] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B]"
        >
          {storeName}
        </a>

        {/* Zone 2: Customer-only navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#94A3B8]"
        >
          <a
            href="#collection"
            onClick={(e) => {
              e.preventDefault();
              onNavigateSection('collection');
            }}
            className="hover:text-[#F8FAFC] hover:underline decoration-[#F59E0B] underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Fruits &amp; Passes
          </a>
          <a
            href="#story"
            onClick={(e) => {
              e.preventDefault();
              onNavigateSection('story');
            }}
            className="hover:text-[#F8FAFC] hover:underline decoration-[#F59E0B] underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            How It Works
          </a>
          <a
            href="#footer"
            onClick={(e) => {
              e.preventDefault();
              onNavigateSection('footer');
            }}
            className="hover:text-[#F8FAFC] hover:underline decoration-[#F59E0B] underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Support
          </a>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#F59E0B] px-4 py-2 text-sm font-semibold text-[#0B1120] transition-colors hover:bg-[#D97706] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B1120]"
          >
            <ShoppingBag className="h-4 w-4 stroke-[2]" aria-hidden="true" />
            <span className="tabular-nums">Cart ({cartCount})</span>
          </button>
        </div>
      </div>
    </header>
  );
}
