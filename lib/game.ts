import { db } from "./supabase";
import { razorpay } from "./razorpay";

export type Listing = {
  id: string;
  name: string;
  description: string;
  website: string;
  logo_url: string;
  amount: number;
  created_at: string;
};

/** Price the current top spot paid. The next spot costs this + 1. */
export async function getLastPrice(): Promise<number> {
  if (PREVIEW_ON) return 7;
  const { data, error } = await db().from("game_state").select("last_price").eq("id", 1).single();
  if (error) throw error;
  return data.last_price as number;
}

/** Newest first. The first visible entry is the current top spot. */
export async function getListings(limit = 50): Promise<Listing[]> {
  if (PREVIEW_ON) return PREVIEW;
  const { data, error } = await db()
    .from("listings")
    .select("id,name,description,website,logo_url,amount,created_at")
    .eq("is_hidden", false)
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? []) as Listing[];
}

export type FinalizeResult = "ok" | "refunded" | "missing" | "refund_failed";

/**
 * Called after a payment is verified (browser callback and webhook both land here).
 * Safe to call repeatedly for the same payment.
 * If someone else took the spot first, the payment is refunded automatically.
 */
export async function finalizePayment(orderId: string, paymentId: string): Promise<FinalizeResult> {
  const { data, error } = await db().rpc("claim_spot", { p_order_id: orderId, p_payment_id: paymentId });
  if (error) throw error;
  if (data === "ok") return "ok";
  if (data === "missing") return "missing";

  // Stale: another business paid first. Refund this payment in full.
  const { data: order } = await db().from("pending_orders").select("amount,status").eq("order_id", orderId).single();
  if (order?.status === "refunded") return "refunded";
  try {
    await razorpay().payments.refund(paymentId, {
      amount: (order?.amount ?? 0) * 100,
      speed: "normal",
      notes: { reason: "Top spot was taken before payment completed" },
    });
    await db().from("pending_orders").update({ status: "refunded" }).eq("order_id", orderId);
    return "refunded";
  } catch (e) {
    console.error("REFUND_FAILED", orderId, paymentId, e);
    return "refund_failed"; // webhook retry or manual refund from the Razorpay dashboard
  }
}

// Dev-only demo data so the UI can be viewed without Supabase: run with UI_PREVIEW=1.
// Disabled automatically in production builds.
const PREVIEW_ON = process.env.UI_PREVIEW === "1" && process.env.NODE_ENV !== "production";
const svg = (c: string, t: string) => `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120"><rect width="120" height="120" rx="28" fill="${c}"/><text x="60" y="78" font-size="52" font-family="Arial" font-weight="700" text-anchor="middle" fill="#fff">${t}</text></svg>`)}`;
const PREVIEW: Listing[] = [
  { id: "1", name: "Chai Point", description: "Fresh-brewed chai and snacks, delivered across Bengaluru.", website: "https://chaipoint.com", logo_url: svg("#ff6b35", "CP"), amount: 7, created_at: "2026-12-29T10:00:00Z" },
  { id: "2", name: "Pixel Studio", description: "Brand design for startups.", website: "https://pixel.studio", logo_url: svg("#5e5ce6", "PS"), amount: 6, created_at: "2026-12-28T10:00:00Z" },
  { id: "3", name: "Green Basket", description: "Organic groceries at your door.", website: "https://greenbasket.in", logo_url: svg("#30d158", "GB"), amount: 5, created_at: "2026-12-27T10:00:00Z" },
  { id: "4", name: "Kite Labs", description: "Cloud tooling for small teams.", website: "https://kitelabs.dev", logo_url: svg("#0a84ff", "KL"), amount: 4, created_at: "2026-12-26T10:00:00Z" },
];
