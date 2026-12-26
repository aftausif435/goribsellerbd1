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
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#0B1120] px-5 py-12 text-[#F8FAFC]">
      <div className="w-full max-w-[420px] rounded-xl border border-[#1F2D4A] bg-[#111A2E] p-8 shadow-xl">
        <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-[#1F2D4A] bg-[#141E33] text-[#F59E0B]">
          {user ? (
            <ShieldAlert className="h-5 w-5 stroke-[1.75] text-red-400" aria-hidden="true" />
          ) : (
            <Lock className="h-5 w-5 stroke-[1.75]" aria-hidden="true" />
          )}
        </div>

        <p className="mt-5 text-xs font-semibold text-[#F59E0B]">{storeName}</p>

        {!authReady ? (
          <>
            <h1 className="mt-1 font-display text-2xl font-bold text-[#F8FAFC]">
              Checking access...
            </h1>
            <p className="mt-2 text-sm text-[#94A3B8]">
              Verifying your sign-in session.
            </p>
          </>
        ) : user ? (
          <>
            <h1 className="mt-1 font-display text-2xl font-bold text-[#F8FAFC]">
              Access restricted
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#94A3B8]">
              Signed in as{' '}
              <span className="font-medium text-[#F8FAFC]">{user.email}</span>.
              Only the verified store owner account can open this dashboard.
            </p>

            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg bg-[#F59E0B] px-4 text-sm font-semibold text-[#0B1120] transition-colors hover:bg-[#D97706]"
              >
                <LogOut className="h-4 w-4 stroke-[2]" aria-hidden="true" />
                Sign out &amp; switch account
              </button>
              <button
                type="button"
                onClick={onBackToStore}
                className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg border border-[#1F2D4A] bg-[#0B1120] px-4 text-sm font-medium text-[#F8FAFC] hover:border-[#F59E0B]"
              >
                <ArrowLeft className="h-4 w-4 stroke-[1.75]" aria-hidden="true" />
                Back to Storefront
              </button>
            </div>
          </>
        ) : (
          <>
            <h1 className="mt-1 font-display text-2xl font-bold text-[#F8FAFC]">
              Owner Sign In
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#94A3B8]">
              This private admin portal is restricted to{' '}
              <span className="font-medium text-[#F8FAFC]">{ADMIN_EMAIL}</span>.
              Sign in with Google to manage fruits, passes, slots, and orders.
            </p>

            {authError && (
              <p
                role="alert"
                className="mt-4 rounded-lg border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-200"
              >
                {authError}
              </p>
            )}

            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                disabled={signingIn}
                onClick={onSignIn}
                className="inline-flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[#F59E0B] px-4 text-sm font-semibold text-[#0B1120] transition-colors hover:bg-[#D97706] disabled:opacity-60"
              >
                {signingIn ? 'Opening Google sign-in...' : 'Sign in with Google'}
              </button>
              <button
                type="button"
                onClick={onBackToStore}
                className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg border border-[#1F2D4A] bg-[#0B1120] px-4 text-sm font-medium text-[#94A3B8] hover:border-[#F59E0B] hover:text-[#F8FAFC]"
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
