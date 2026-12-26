import { FormEvent, useState } from 'react';

interface FooterProps {
  storeName: string;
  contactEmail: string;
  onNavigateSection: (sectionId: string) => void;
  onOpenManager: () => void;
  onOpenCart: () => void;
}

export function Footer({
  storeName,
  contactEmail,
  onNavigateSection,
  onOpenManager,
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
    <footer id="footer" className="border-t border-[#E5E7EB] bg-[#FAFAFA]">
      <div className="mx-auto max-w-[1200px] px-5 py-14 sm:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="font-display text-xl font-semibold tracking-tight text-[#111827]">
              {storeName}
            </p>
            <p className="mt-3 max-w-[38ch] text-sm leading-relaxed text-[#525866]">
              Modern essentials for the home and desk. Questions about an order
              or wholesale inquiries? Write to{' '}
              <a
                href={`mailto:${contactEmail}`}
                className="text-[#111827] underline decoration-[#D1D5DB] underline-offset-4 hover:decoration-[#111827]"
              >
                {contactEmail}
              </a>
              .
            </p>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-xs font-semibold tracking-[0.04em] text-[#111827]">
              Store
            </h3>
            <ul className="mt-3.5 space-y-2.5 text-sm text-[#525866]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('collection')}
                  className="hover:text-[#111827] transition-colors"
                >
                  Shop All
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('story')}
                  className="hover:text-[#111827] transition-colors"
                >
                  Our Story
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenCart}
                  className="hover:text-[#111827] transition-colors"
                >
                  Shopping Bag
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenManager}
                  className="hover:text-[#111827] transition-colors"
                >
                  Admin Panel
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-5">
            <h3 className="text-xs font-semibold tracking-[0.04em] text-[#111827]">
              Seasonal Notes
            </h3>
            <p className="mt-3.5 text-sm text-[#525866]">
              Occasional updates on small-batch restocks and new arrivals.
            </p>

            {subscribed ? (
              <p className="mt-4 text-sm font-medium text-[#0F4C81]">
                Thank you for subscribing. You are on the list.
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
                  placeholder="you@example.com"
                  className="min-h-[42px] flex-1 rounded-md border border-[#E5E7EB] bg-white px-3.5 text-sm text-[#111827] placeholder:text-[#6B7280] focus:border-[#0F4C81] focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/15"
                />
                <button
                  type="submit"
                  className="min-h-[42px] rounded-md bg-[#111827] px-5 text-sm font-medium text-white transition-colors hover:bg-[#0F4C81] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C81] focus-visible:ring-offset-2"
                >
                  Subscribe
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-2 border-t border-[#E5E7EB] pt-6 text-xs text-[#525866] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} {storeName}. All rights reserved.</p>
          <p>Free storefront data is saved locally in your browser.</p>
        </div>
      </div>
    </footer>
  );
}
