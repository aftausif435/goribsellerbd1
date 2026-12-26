import { ArrowLeft, Lock, LogOut, ShieldAlert } from 'lucide-react';
import { User } from 'firebase/auth';
import { ADMIN_EMAIL } from '../firebase';

interface AdminAuthGateProps {
  storeName: string;
  authReady: boolean;
  user: User | null;
  authError: string | null;
  signingIn: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  onBackToStore: () => void;
}

export function AdminAuthGate({
  storeName,
  authReady,
  user,
  authError,
  signingIn,
  onSignIn,
  onSignOut,
  onBackToStore,
}: AdminAuthGateProps) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAFAFA] px-5 py-12 text-[#111827]">
      <div className="w-full max-w-[420px] rounded-lg border border-[#E5E7EB] bg-white p-8">
        <div className="flex h-11 w-11 items-center justify-center rounded-md bg-[#F1F2F4] text-[#111827]">
          {user ? (
            <ShieldAlert className="h-5 w-5 stroke-[1.75] text-red-600" aria-hidden="true" />
          ) : (
            <Lock className="h-5 w-5 stroke-[1.75]" aria-hidden="true" />
          )}
        </div>

        <p className="mt-5 text-xs font-medium text-[#525866]">{storeName}</p>

        {!authReady ? (
          <>
            <h1 className="mt-1 font-display text-2xl font-medium text-[#111827]">
              Checking access...
            </h1>
            <p className="mt-2 text-sm text-[#525866]">
              Verifying your sign-in session.
            </p>
          </>
        ) : user ? (
          <>
            <h1 className="mt-1 font-display text-2xl font-medium text-[#111827]">
              Access restricted
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#525866]">
              Signed in as{' '}
              <span className="font-medium text-[#111827]">{user.email}</span>.
              Only the verified store owner account can open this dashboard.
            </p>

            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-md bg-[#111827] px-4 text-sm font-medium text-white transition-colors hover:bg-[#0F4C81]"
              >
                <LogOut className="h-4 w-4 stroke-[1.75]" aria-hidden="true" />
                Sign out & switch account
              </button>
              <button
                type="button"
                onClick={onBackToStore}
                className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-md border border-[#E5E7EB] bg-white px-4 text-sm font-medium text-[#111827] hover:border-[#111827]"
              >
                <ArrowLeft className="h-4 w-4 stroke-[1.75]" aria-hidden="true" />
                Back to Storefront
              </button>
            </div>
          </>
        ) : (
          <>
            <h1 className="mt-1 font-display text-2xl font-medium text-[#111827]">
              Owner Sign In
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#525866]">
              This private admin portal is restricted to{' '}
              <span className="font-medium text-[#111827]">{ADMIN_EMAIL}</span>.
              Sign in with Google to manage products, slots, and orders.
            </p>

            {authError && (
              <p
                role="alert"
                className="mt-4 rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
              >
                {authError}
              </p>
            )}

            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                disabled={signingIn}
                onClick={onSignIn}
                className="inline-flex min-h-[44px] w-full items-center justify-center rounded-md bg-[#0F4C81] px-4 text-sm font-medium text-white transition-colors hover:bg-[#0B3A63] disabled:opacity-60"
              >
                {signingIn ? 'Opening Google sign-in...' : 'Sign in with Google'}
              </button>
              <button
                type="button"
                onClick={onBackToStore}
                className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-md border border-[#E5E7EB] bg-white px-4 text-sm font-medium text-[#525866] hover:border-[#111827] hover:text-[#111827]"
              >
                <ArrowLeft className="h-4 w-4 stroke-[1.75]" aria-hidden="true" />
                Back to Storefront
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
