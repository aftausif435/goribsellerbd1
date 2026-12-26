import { ShoppingBag, X } from 'lucide-react';

interface HeaderProps {
  storeName: string;
  cartCount: number;
  showBanner: boolean;
  bannerText: string;
  onDismissBanner: () => void;
  onOpenCart: () => void;
  onOpenManager: () => void;
  onNavigateSection: (sectionId: string) => void;
}

export function Header({
  storeName,
  cartCount,
  showBanner,
  bannerText,
  onDismissBanner,
  onOpenCart,
  onOpenManager,
  onNavigateSection,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 bg-[#FAFAFA]/95 backdrop-blur-sm border-b border-[#E5E7EB]">
      {showBanner && bannerText.trim().length > 0 && (
        <div className="bg-[#111827] text-white">
          <div className="mx-auto flex h-9 max-w-[1200px] items-center justify-between gap-4 px-5 sm:px-8">
            <p className="truncate text-xs tracking-[0.01em] text-white/90">
              {bannerText}
            </p>
            <button
              type="button"
              onClick={onDismissBanner}
              aria-label="Dismiss announcement"
              className="flex h-6 w-6 shrink-0 items-center justify-center text-white/70 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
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
          className="font-display text-xl font-semibold tracking-tight text-[#111827] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C81]"
        >
          {storeName}
        </a>

        {/* Zone 2: 4 clean single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#525866]"
        >
          <a
            href="#collection"
            onClick={(e) => {
              e.preventDefault();
              onNavigateSection('collection');
            }}
            className="hover:text-[#111827] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Shop
          </a>
          <a
            href="#story"
            onClick={(e) => {
              e.preventDefault();
              onNavigateSection('story');
            }}
            className="hover:text-[#111827] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Our Story
          </a>
          <a
            href="#footer"
            onClick={(e) => {
              e.preventDefault();
              onNavigateSection('footer');
            }}
            className="hover:text-[#111827] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Contact
          </a>
          <button
            type="button"
            onClick={onOpenManager}
            className="hover:text-[#111827] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C81]"
          >
            Admin Panel
          </button>
        </nav>

        {/* Zone 3: 1 primary action (plus mobile Admin access) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenManager}
            className="text-sm font-medium text-[#525866] hover:text-[#111827] hover:underline underline-offset-4 whitespace-nowrap shrink-0 md:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C81]"
          >
            Admin
          </button>
          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-md bg-[#111827] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#0F4C81] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C81] focus-visible:ring-offset-2"
          >
            <ShoppingBag className="h-4 w-4 stroke-[1.75]" aria-hidden="true" />
            <span className="tabular-nums">Bag ({cartCount})</span>
          </button>
        </div>
      </div>
    </header>
  );
}
