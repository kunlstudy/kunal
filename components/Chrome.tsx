import Link from "next/link";

export function Nav() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-black/60 backdrop-blur-xl backdrop-saturate-150">
      <nav className="mx-auto flex h-12 max-w-[1024px] items-center justify-between px-5 text-[13px] text-white/80">
        <Link href="/" className="text-[17px] font-semibold tracking-tight text-white">
          Climb<span className="text-gradient-hot">Top</span>
        </Link>
        <div className="flex items-center gap-6">
          <Link href="/#how" className="hidden transition hover:text-white sm:inline">How it works</Link>
          <Link href="/#board" className="hidden transition hover:text-white sm:inline">Leaderboard</Link>
          <Link href="/#claim" className="rounded-full bg-blue px-3.5 py-1 font-medium text-white transition hover:bg-[#0077ed]">
            Claim the top
          </Link>
        </div>
      </nav>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="bg-canvas px-5 py-10 text-xs text-ink-soft">
      <div className="mx-auto max-w-[1024px]">
        <p>
          ClimbTop is a public leaderboard of businesses. The top spot goes to whoever pays the most. Payments are processed securely by Razorpay.
        </p>
        <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 border-t border-black/10 pt-5">
          <span>© 2026 ClimbTop</span>
          <Link href="/terms" className="hover:underline">Terms</Link>
          <Link href="/privacy" className="hover:underline">Privacy</Link>
          <Link href="/refunds" className="hover:underline">Refunds</Link>
          <Link href="/contact" className="hover:underline">Contact</Link>
        </div>
      </div>
    </footer>
  );
}

export function LegalPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <>
      <Nav />
      <main className="flex-1 bg-white px-5 pb-24 pt-32">
        <article className="mx-auto max-w-[680px] text-[17px] leading-relaxed text-ink [&_h2]:mb-2 [&_h2]:mt-10 [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:tracking-tight [&_p]:text-ink-soft [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:text-ink-soft [&_li]:mt-1">
          <h1 className="text-5xl font-semibold tracking-tight">{title}</h1>
          <p className="mt-3 text-sm">Last updated: 30 December 2026</p>
          {children}
        </article>
      </main>
      <Footer />
    </>
  );
}

export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "hello@climbtop.in";
