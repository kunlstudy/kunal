"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

type RazorpayResponse = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
type RazorpayCtor = new (opts: Record<string, unknown>) => { open(): void };

declare global {
  interface Window {
    Razorpay?: RazorpayCtor;
  }
}

function loadCheckout(): Promise<boolean> {
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

type Phase =
  | { t: "idle" }
  | { t: "working"; msg: string }
  | { t: "done" }
  | { t: "refunded" }
  | { t: "pending" }
  | { t: "error"; msg: string };

const inputCls =
  "w-full rounded-xl border border-black/10 bg-white px-4 py-3.5 text-[17px] text-ink placeholder:text-ink-soft/60 outline-none transition focus:border-blue focus:ring-4 focus:ring-blue/15";

export default function ClaimForm({ price }: { price: number }) {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>({ t: "idle" });
  const [preview, setPreview] = useState<string | null>(null);
  const [desc, setDesc] = useState("");
  const formRef = useRef<HTMLFormElement>(null);

  const busy = phase.t === "working";

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const fd = new FormData(e.currentTarget);

    setPhase({ t: "working", msg: "Preparing secure checkout…" });
    const res = await fetch("/api/order", { method: "POST", body: fd }).catch(() => null);
    const data = res ? await res.json().catch(() => null) : null;
    if (!res?.ok || !data?.orderId) {
      setPhase({ t: "error", msg: data?.error ?? "Network error. Please try again." });
      return;
    }

    if (!(await loadCheckout()) || !window.Razorpay) {
      setPhase({ t: "error", msg: "Could not load the payment window. Check your connection." });
      return;
    }

    const rzp = new window.Razorpay({
      key: data.keyId,
      amount: data.amount * 100,
      currency: "INR",
      order_id: data.orderId,
      name: "ClimbTop",
      description: `Top spot for ₹${data.amount}`,
      theme: { color: "#0071e3" },
      modal: { ondismiss: () => setPhase({ t: "idle" }) },
      handler: async (r: RazorpayResponse) => {
        setPhase({ t: "working", msg: "Confirming your payment…" });
        const v = await fetch("/api/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderId: r.razorpay_order_id, paymentId: r.razorpay_payment_id, signature: r.razorpay_signature }),
        }).catch(() => null);
        const out = v ? await v.json().catch(() => null) : null;
        if (out?.status === "ok") {
          setPhase({ t: "done" });
          formRef.current?.reset();
          setPreview(null);
          setDesc("");
          router.refresh();
          window.scrollTo({ top: 0, behavior: "smooth" });
        } else if (out?.status === "refunded") {
          setPhase({ t: "refunded" });
          router.refresh();
        } else {
          setPhase({ t: "pending" });
        }
      },
    });
    rzp.open();
  }

  if (phase.t === "done") {
    return (
      <div className="pop rounded-3xl bg-white p-10 text-center shadow-[0_8px_40px_rgba(0,0,0,0.06)]">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#30d158] text-3xl text-white">✓</div>
        <h3 className="text-3xl font-semibold tracking-tight">You’re on top.</h3>
        <p className="mt-3 text-lg text-ink-soft">Your business is live at the top spot. Anyone who wants it now has to pay more.</p>
        <button onClick={() => setPhase({ t: "idle" })} className="mt-6 text-blue hover:underline">Done</button>
      </div>
    );
  }

  if (phase.t === "refunded") {
    return (
      <div className="pop rounded-3xl bg-white p-10 text-center shadow-[0_8px_40px_rgba(0,0,0,0.06)]">
        <h3 className="text-3xl font-semibold tracking-tight">Someone got there first.</h3>
        <p className="mt-3 text-lg text-ink-soft">
          Another business took the spot while you were paying. We’ve refunded your payment in full. It reaches your account in 5–7 working days.
        </p>
        <button onClick={() => setPhase({ t: "idle" })} className="mt-6 text-blue hover:underline">Try again at the new price</button>
      </div>
    );
  }

  if (phase.t === "pending") {
    return (
      <div className="pop rounded-3xl bg-white p-10 text-center shadow-[0_8px_40px_rgba(0,0,0,0.06)]">
        <h3 className="text-3xl font-semibold tracking-tight">Payment received.</h3>
        <p className="mt-3 text-lg text-ink-soft">
          We’re still confirming it. Your listing will appear within a minute. If it doesn’t, contact us and we’ll sort it out.
        </p>
      </div>
    );
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} className="space-y-5 rounded-3xl bg-white p-6 shadow-[0_8px_40px_rgba(0,0,0,0.06)] sm:p-10">
      <div>
        <label htmlFor="name" className="mb-2 block text-sm font-medium text-ink-soft">Business name</label>
        <input id="name" name="name" required minLength={2} maxLength={60} placeholder="Chai Point" className={inputCls} />
      </div>

      <div>
        <label htmlFor="description" className="mb-2 flex justify-between text-sm font-medium text-ink-soft">
          <span>One-line description</span>
          <span className="tabular-nums">{desc.length}/160</span>
        </label>
        <textarea
          id="description" name="description" required minLength={10} maxLength={160} rows={3}
          value={desc} onChange={(e) => setDesc(e.target.value)}
          placeholder="Fresh-brewed chai and snacks, delivered across Bengaluru." className={`${inputCls} resize-none`}
        />
      </div>

      <div>
        <label htmlFor="website" className="mb-2 block text-sm font-medium text-ink-soft">Website</label>
        <input id="website" name="website" type="url" required placeholder="https://yourbusiness.com" className={inputCls} />
      </div>

      <div>
        <label htmlFor="logo" className="mb-2 block text-sm font-medium text-ink-soft">Logo (PNG, JPG or WebP, up to 2 MB)</label>
        <label htmlFor="logo" className="flex cursor-pointer items-center gap-4 rounded-xl border border-dashed border-black/20 bg-canvas px-4 py-4 transition hover:border-blue">
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="Logo preview" className="h-14 w-14 rounded-xl bg-white object-contain" />
          ) : (
            <span className="flex h-14 w-14 items-center justify-center rounded-xl bg-white text-2xl text-ink-soft">+</span>
          )}
          <span className="text-[17px] text-ink-soft">{preview ? "Change logo" : "Choose an image"}</span>
        </label>
        <input
          id="logo" name="logo" type="file" required accept="image/png,image/jpeg,image/webp" className="sr-only"
          onChange={(e) => {
            const f = e.target.files?.[0];
            setPreview(f ? URL.createObjectURL(f) : null);
          }}
        />
      </div>

      {phase.t === "error" && (
        <p role="alert" className="rounded-xl bg-[#ff3b30]/10 px-4 py-3 text-[15px] text-[#d70015]">{phase.msg}</p>
      )}

      <button
        type="submit" disabled={busy}
        className="w-full rounded-full bg-blue px-6 py-4 text-[19px] font-medium text-white transition hover:bg-[#0077ed] active:scale-[0.99] disabled:opacity-60"
      >
        {busy ? phase.msg : `Pay ₹${price} and take the top`}
      </button>
      <p className="text-center text-sm text-ink-soft">
        Secure payment by Razorpay · UPI, cards, netbanking · If someone beats you to it, you’re refunded automatically.
      </p>
    </form>
  );
}
