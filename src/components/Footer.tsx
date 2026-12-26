import { FormEvent, useState } from 'react';

interface FooterProps {
  storeName: string;
  contactEmail: string;
  onNavigateSection: (sectionId: string) => void;
  onOpenCart: () => void;
}

export function Footer({
  storeName,
  contactEmail,
  onNavigateSection,
  onOpenCart,
}: FooterProps) {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer id="footer" className="border-t border-[#1F2D4A] bg-[#0B1120]">
      <div className="mx-auto max-w-[1200px] px-5 py-14 sm:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="font-display text-xl font-bold tracking-tight text-[#F8FAFC]">
              {storeName}
            </p>
            <p className="mt-3 max-w-[38ch] text-sm leading-relaxed text-[#94A3B8]">
              Mythical Blox Fruits, permanent gamepasses, and fast raid carries.
              Need help with an order or trade slot? Reach out at{' '}
              {/^[^\s@<>?#"']+@[^\s@<>?#"']+\.[^\s@<>?#"']+$/.test(contactEmail.trim()) ? (
                <a
                  href={`mailto:${encodeURIComponent(contactEmail.trim())}`}
                  className="text-[#F8FAFC] underline decoration-[#334155] underline-offset-4 hover:decoration-[#F59E0B]"
                >
                  {contactEmail}
                </a>
              ) : (
                <span className="text-[#F8FAFC]">{contactEmail}</span>
              )}
              .
            </p>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-xs font-semibold tracking-[0.04em] text-[#F8FAFC]">
              Store
            </h3>
            <ul className="mt-3.5 space-y-2.5 text-sm text-[#94A3B8]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('collection')}
                  className="hover:text-[#F59E0B] transition-colors"
                >
                  Fruits &amp; Passes
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('story')}
                  className="hover:text-[#F59E0B] transition-colors"
                >
                  How It Works
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenCart}
                  className="hover:text-[#F59E0B] transition-colors"
                >
                  Your Cart
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-5">
            <h3 className="text-xs font-semibold tracking-[0.04em] text-[#F8FAFC]">
              Stock Alerts
            </h3>
            <p className="mt-3.5 text-sm text-[#94A3B8]">
              Get notified when Kitsune, Dragon, or discounted gamepasses restock.
            </p>

            {subscribed ? (
              <p className="mt-4 text-sm font-medium text-[#F59E0B]">
                You are on the restock alert list.
              </p>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="mt-4 flex flex-col gap-2.5 sm:flex-row"
              >
                <label htmlFor="newsletter-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="newsletter-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="player@example.com"
                  className="min-h-[42px] flex-1 rounded-lg border border-[#1F2D4A] bg-[#111A2E] px-3.5 text-sm text-[#F8FAFC] placeholder:text-[#64748B] focus:border-[#F59E0B] focus:outline-none focus:ring-2 focus:ring-[#F59E0B]/20"
                />
                <button
                  type="submit"
                  className="min-h-[42px] rounded-lg bg-[#F59E0B] px-5 text-sm font-semibold text-[#0B1120] transition-colors hover:bg-[#D97706] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B1120]"
                >
                  Notify Me
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-2 border-t border-[#1F2D4A] pt-6 text-xs text-[#94A3B8] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} {storeName}. All rights reserved.</p>
          <p>Independent Blox Fruits store · Not affiliated with Roblox Corporation</p>
        </div>
      </div>
    </footer>
  );
}
