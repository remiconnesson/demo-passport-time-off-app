import { CalendarClock, CircleAlert, Plane } from "lucide-react";
import { headers } from "next/headers";
import { TimeOffRequestForm } from "@/components/time-off-request-form";
import {
  getStringClaim,
  PASSPORT_HEADER,
  type PassportClaims,
  type PassportSession,
  parsePassportSession,
} from "@/lib/passport";

export const dynamic = "force-dynamic";

const leaveBalances = [
  { label: "Vacation", used: 5, total: 20 },
  { label: "Sick", used: 1, total: 8 },
  { label: "Personal", used: 1, total: 4 },
];

export default async function Home() {
  const requestHeaders = await headers();
  const session = parsePassportSession(requestHeaders.get(PASSPORT_HEADER));
  const isVercel = process.env.VERCEL === "1";

  return (
    <div className="min-h-screen bg-[#f4f4f0] text-[#171717]">
      <SiteHeader session={session} />
      <main className="mx-auto w-full max-w-[1280px] px-4 pb-16 min-[375px]:px-6 md:px-8">
        {session.status === "authenticated" ? (
          <AuthenticatedView claims={session.claims} />
        ) : (
          <UnavailableView session={session} isVercel={isVercel} />
        )}
      </main>
    </div>
  );
}

function AuthenticatedView({ claims }: { claims: PassportClaims }) {
  const displayName =
    getStringClaim(claims, "name") ??
    getStringClaim(claims, "email") ??
    "there";

  return (
    <>
      <section className="border-x border-b border-black bg-white">
        <div className="grid lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="p-6 md:p-8 lg:p-10">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase text-[#5f5f5f]">
              <span className="h-2 w-2 bg-[#1a7f37]" />
              Signed in with Vercel Passport
            </div>
            <h1 className="mt-6 text-4xl font-semibold leading-[1.08] text-balance md:text-5xl">
              Welcome back, {displayName}.
            </h1>
            <p className="mt-4 max-w-[65ch] text-base leading-7 text-[#5f5f5f]">
              Plan your time away, track your balances, and submit new leave
              requests for approval — all tied to your verified Passport
              identity.
            </p>
          </div>
          <BalancePanel />
        </div>
      </section>

      <div className="mt-8">
        <TimeOffRequestForm requesterName={displayName} />
      </div>
    </>
  );
}

function BalancePanel() {
  return (
    <aside className="flex flex-col border-t border-black bg-[#e7f5ec] p-6 md:p-8 lg:border-t-0 lg:border-l">
      <div className="flex items-center gap-2">
        <Plane className="size-4" aria-hidden="true" />
        <p className="text-xs font-semibold uppercase">Your balance</p>
      </div>
      <ul className="mt-6 flex flex-1 flex-col justify-center gap-5">
        {leaveBalances.map((balance) => {
          const remaining = balance.total - balance.used;
          const pct = Math.round((balance.used / balance.total) * 100);
          return (
            <li key={balance.label}>
              <div className="flex items-baseline justify-between">
                <p className="text-sm font-semibold">{balance.label}</p>
                <p className="font-mono text-xs text-[#166534]">
                  {remaining} of {balance.total} days left
                </p>
              </div>
              <div className="mt-2 h-2 w-full border border-[#1a7f37]/30 bg-white">
                <div
                  className="h-full bg-[#1a7f37]"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}

function UnavailableView({
  session,
  isVercel,
}: {
  session: PassportSession;
  isVercel: boolean;
}) {
  const isInvalid = session.status === "invalid";

  return (
    <section className="grid border-x border-b border-black bg-[#171717] text-white md:grid-cols-[1fr_2fr]">
      <div className="border-b border-white/20 p-6 md:border-r md:border-b-0 md:p-8">
        <CircleAlert
          className={`size-8 ${isInvalid ? "text-[#ff8f86]" : "text-[#f5c26b]"}`}
          aria-hidden="true"
        />
        <p className="mt-8 flex items-center gap-2 text-xs font-semibold uppercase text-white/60">
          <CalendarClock className="size-4" aria-hidden="true" />
          Time off
        </p>
        <p className="mt-2 text-xl font-semibold">
          {isInvalid ? "Sign-in unreadable" : "Sign in required"}
        </p>
      </div>
      <div className="p-6 md:p-8">
        <h1 className="text-3xl font-semibold text-balance md:text-4xl">
          Verify your identity to request time off.
        </h1>
        <p className="mt-4 max-w-[65ch] text-base leading-7 text-white/70">
          {isVercel
            ? "This request reached the deployment without a readable Passport identity header, so we can't load your time-off profile yet."
            : "Local development does not pass through Vercel Deployment Protection. The live deployment supplies your verified Passport identity after sign-in."}
        </p>
      </div>
    </section>
  );
}

function SiteHeader({ session }: { session: PassportSession }) {
  const authenticated = session.status === "authenticated";
  const displayName = authenticated
    ? (getStringClaim(session.claims, "name") ??
      getStringClaim(session.claims, "email") ??
      "Signed in")
    : null;
  const initial = displayName
    ? displayName.trim().charAt(0).toUpperCase()
    : "?";

  return (
    <header className="border-b border-black bg-[#171717] text-white">
      <div className="mx-auto flex min-h-14 w-full max-w-[1280px] items-center justify-between gap-4 px-4 min-[375px]:px-6 md:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <Plane className="size-4 text-[#7ce38b]" aria-hidden="true" />
          <p className="truncate text-sm font-medium">Passport Time Off</p>
        </div>
        {authenticated ? (
          <div className="flex items-center gap-3">
            <span className="hidden truncate text-sm font-medium sm:inline">
              {displayName}
            </span>
            <span className="flex size-8 items-center justify-center bg-[#7ce38b] text-sm font-semibold text-[#171717]">
              {initial}
            </span>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-xs font-medium">
            <span className="h-2 w-2 bg-[#f5a623]" />
            <span>Not signed in</span>
          </div>
        )}
      </div>
    </header>
  );
}
