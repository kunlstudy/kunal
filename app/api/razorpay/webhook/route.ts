import { verifyWebhookSignature } from "@/lib/razorpay";
import { finalizePayment } from "@/lib/game";

/**
 * Safety net: if a customer pays but closes the tab before the browser callback runs,
 * Razorpay calls this endpoint and we still award (or refund) the spot.
 */
export async function POST(req: Request) {
  const raw = await req.text();
  const sig = req.headers.get("x-razorpay-signature") ?? "";
  if (!verifyWebhookSignature(raw, sig)) return new Response("invalid signature", { status: 400 });

  let event: { event?: string; payload?: { payment?: { entity?: { id?: string; order_id?: string } } } };
  try {
    event = JSON.parse(raw);
  } catch {
    return new Response("bad json", { status: 400 });
  }

  if (event.event === "payment.captured") {
    const p = event.payload?.payment?.entity;
    if (p?.id && p.order_id) {
      try {
        await finalizePayment(p.order_id, p.id);
      } catch (e) {
        console.error("WEBHOOK_FINALIZE_FAILED", e);
        return new Response("retry", { status: 500 }); // Razorpay retries on non-2xx
      }
    }
  }
  return new Response("ok");
}
