import { Suspense } from "react";
import { connection } from "next/server";
import { Nav, Footer } from "@/components/Chrome";
import Reveal from "@/components/Reveal";
import ClaimForm from "@/components/ClaimForm";
import AutoRefresh from "@/components/AutoRefresh";
import { getLastPrice, getListings, type Listing } from "@/lib/game";

const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;
const day = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
const host = (url: string) => {
  try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return url; }
};

export default function Home() {
  return (
    <>
      <Nav />
      <main className="flex-1">
        <Suspense fallback={<BoardSkeleton />}>
          <Board />
        </Suspense>
        <HowItWorks />
      </main>
      <Footer />
    </>
  );
}

async function Board() {
  await connection(); // always render live data, never bake it into the static shell
  let price = 1;
  let listings: Listing[] = [];
  try {
    const [last, rows] = await Promise.all([getLastPrice(), getListings()]);
    price = last + 1;
    listings = rows;
  } catch (e) {
    console.error("BOARD_LOAD_FAILED", e);
    return <SetupNeeded />;
  }
  const [king, ...rest] = listings;

  return (
    <>
      <AutoRefresh />

      {/* Hero */}
      <section className="relative overflow-hidden bg-black px-5 pb-24 pt-36 text-center text-white sm:pt-44">
        <div className="hero-glow pointer-events-none absolute left-1/2 top-24 h-[420px] w-[720px] rounded-full bg-[radial-gradient(closest-side,rgba(255,55,95,0.35),rgba(191,90,242,0.18),transparent)] blur-2xl" />
        <div className="relative mx-auto max-w-[980px]">
          <Reveal>
            <p className="text-lg font-medium text-[#ff9f0a] sm:text-xl">The internet’s most honest billboard.</p>
          </Reveal>
          <Reveal delay={80}>
            <h1 className="text-gradient-light mt-3 text-[56px] font-semibold leading-[1.03] tracking-[-0.03em] sm:text-[96px]">
              Climb to<br />the top.
            </h1>
          </Reveal>
          <Reveal delay={160}>
            <p className="mx-auto mt-6 max-w-[620px] text-xl leading-snug text-white/70 sm:text-2xl">
              One spot. One business. Pay ₹1 more than whoever’s there and it’s yours.
            </p>
          </Reveal>
          <Reveal delay={240}>
            <div className="mt-12">
              <p className="text-sm uppercase tracking-[0.2em] text-white/50">The top spot costs</p>
              <p className="text-gradient-hot text-[88px] font-semibold leading-none tracking-[-0.04em] tabular-nums sm:text-[160px]">
                {inr(price)}
              </p>
            </div>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <a href="#claim" className="rounded-full bg-blue px-7 py-3.5 text-[19px] font-medium text-white transition hover:bg-[#0077ed]">
                Claim it for {inr(price)}
              </a>
              <a href="#how" className="text-[19px] text-[#2997ff] hover:underline">How it works ›</a>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Current king */}
      <section className="bg-black px-5 pb-28 text-white">
        <Reveal className="mx-auto max-w-[980px]">
          {king ? <King l={king} /> : <EmptyThrone />}
        </Reveal>
      </section>

      {/* Claim */}
      <section id="claim" className="scroll-mt-12 bg-canvas px-5 py-28">
        <div className="mx-auto max-w-[640px]">
          <Reveal>
            <h2 className="text-center text-[44px] font-semibold leading-[1.07] tracking-[-0.02em] text-ink sm:text-[64px]">
              Your turn.
            </h2>
            <p className="mx-auto mb-10 mt-4 max-w-[480px] text-center text-xl text-ink-soft">
              Add your business and take the top spot for {inr(price)}. It goes live the moment your payment clears.
            </p>
          </Reveal>
          <Reveal delay={100}>
            <ClaimForm price={price} />
          </Reveal>
        </div>
      </section>

      {/* Leaderboard */}
      <section id="board" className="scroll-mt-12 bg-white px-5 py-28">
        <div className="mx-auto max-w-[760px]">
          <Reveal>
            <h2 className="text-center text-[44px] font-semibold leading-[1.07] tracking-[-0.02em] text-ink sm:text-[64px]">
              Everyone who<br />held the crown.
            </h2>
          </Reveal>
          <div className="mt-14 divide-y divide-black/10">
            {rest.length === 0 && (
              <p className="py-10 text-center text-xl text-ink-soft">No one has been dethroned yet. Be the one to start the climb.</p>
            )}
            {rest.map((l, i) => (
              <Reveal key={l.id}>
                <a href={l.website} target="_blank" rel="noopener noreferrer nofollow ugc" className="group flex items-center gap-5 py-6">
                  <span className="w-8 text-xl font-semibold tabular-nums text-ink-soft">#{i + 2}</span>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={l.logo_url} alt="" loading="lazy" className="h-14 w-14 shrink-0 rounded-2xl bg-canvas object-contain" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xl font-semibold tracking-tight text-ink group-hover:text-blue">{l.name}</span>
                    <span className="block truncate text-[15px] text-ink-soft">{l.description}</span>
                  </span>
                  <span className="text-right">
                    <span className="block text-xl font-semibold tabular-nums text-ink">{inr(l.amount)}</span>
                    <span className="block text-xs text-ink-soft">{day(l.created_at)}</span>
                  </span>
                </a>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

function King({ l }: { l: Listing }) {
  return (
    <a
      href={l.website} target="_blank" rel="noopener noreferrer nofollow ugc"
      className="group relative block overflow-hidden rounded-[32px] border border-white/10 bg-gradient-to-b from-[#1c1c1e] to-[#0b0b0c] p-8 transition hover:border-white/25 sm:p-14"
    >
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#ff375f]/20 blur-3xl" />
      <p className="relative mb-8 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-sm font-medium text-[#ff9f0a]">
        <span aria-hidden>👑</span> Holding the top spot · paid {inr(l.amount)}
      </p>
      <div className="relative flex flex-col items-start gap-8 sm:flex-row sm:items-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={l.logo_url} alt={`${l.name} logo`} className="h-28 w-28 shrink-0 rounded-[28px] bg-white object-contain p-2 shadow-2xl sm:h-36 sm:w-36" />
        <div className="min-w-0">
          <h2 className="text-gradient-light break-words text-4xl font-semibold tracking-tight sm:text-6xl">{l.name}</h2>
          <p className="mt-3 break-words text-xl leading-snug text-white/70 sm:text-2xl">{l.description}</p>
          <p className="mt-5 text-lg text-[#2997ff] group-hover:underline">Visit {host(l.website)} ›</p>
        </div>
      </div>
    </a>
  );
}

function EmptyThrone() {
  return (
    <div className="rounded-[32px] border border-dashed border-white/20 p-14 text-center">
      <p className="text-6xl" aria-hidden>👑</p>
      <h2 className="mt-4 text-4xl font-semibold tracking-tight">The throne is empty.</h2>
      <p className="mt-3 text-xl text-white/60">Be the very first business at the top. It costs just ₹1.</p>
    </div>
  );
}

function HowItWorks() {
  const steps = [
    { n: "1", t: "See the price", d: "The top spot starts at ₹1. Each time it changes hands, the price goes up by ₹1." },
    { n: "2", t: "Add your business", d: "Name, logo, one line about what you do and your website. Takes a minute. No account needed." },
    { n: "3", t: "Pay and go live", d: "Pay securely with UPI, card or netbanking. You’re at the top instantly, until someone pays ₹1 more." },
  ];
  return (
    <section id="how" className="scroll-mt-12 bg-black px-5 py-28 text-white">
      <div className="mx-auto max-w-[980px]">
        <Reveal>
          <h2 className="text-gradient-light text-center text-[44px] font-semibold leading-[1.07] tracking-[-0.02em] sm:text-[64px]">
            Simple. Competitive.<br />Always rising.
          </h2>
        </Reveal>
        <div className="mt-16 grid gap-5 md:grid-cols-3">
          {steps.map((s, i) => (
            <Reveal key={s.n} delay={i * 100}>
              <div className="h-full rounded-[28px] bg-[#1c1c1e] p-8">
                <p className="text-gradient-hot text-6xl font-semibold">{s.n}</p>
                <h3 className="mt-6 text-2xl font-semibold tracking-tight">{s.t}</h3>
                <p className="mt-2 text-lg leading-snug text-white/60">{s.d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function BoardSkeleton() {
  return (
    <section className="bg-black px-5 pb-28 pt-44" aria-busy="true" aria-label="Loading">
      <div className="mx-auto max-w-[980px] space-y-6">
        <div className="skeleton mx-auto h-24 w-3/4 rounded-3xl" />
        <div className="skeleton mx-auto h-40 w-1/2 rounded-3xl" />
        <div className="skeleton h-72 rounded-[32px]" />
      </div>
    </section>
  );
}

function SetupNeeded() {
  return (
    <section className="bg-black px-5 pb-28 pt-44 text-center text-white">
      <div className="mx-auto max-w-[640px]">
        <h1 className="text-5xl font-semibold tracking-tight">Almost there.</h1>
        <p className="mt-4 text-xl text-white/60">
          The database isn’t connected yet. Add your Supabase and Razorpay keys to <code className="text-white">.env.local</code>, then run the SQL in <code className="text-white">supabase/schema.sql</code>. See README.md.
        </p>
      </div>
    </section>
  );
}
