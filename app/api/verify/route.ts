import { z } from "zod";
import { verifyCheckoutSignature } from "@/lib/razorpay";
import { finalizePayment } from "@/lib/game";

const schema = z.object({
  orderId: z.string().min(5).max(64),
  paymentId: z.string().min(5).max(64),
  signature: z.string().min(10).max(128),
});

export async function POST(req: Request) {
  const body = schema.safeParse(await req.json().catch(() => null));
  if (!body.success) return Response.json({ status: "invalid" }, { status: 400 });
  const { orderId, paymentId, signature } = body.data;

  if (!verifyCheckoutSignature(orderId, paymentId, signature)) {
    return Response.json({ status: "invalid" }, { status: 400 });
  }

  try {
    const result = await finalizePayment(orderId, paymentId);
    return Response.json({ status: result });
  } catch (e) {
    // Payment is safe on Razorpay; the webhook will finalize it.
    console.error("VERIFY_FAILED", e);
    return Response.json({ status: "pending" }, { status: 202 });
  }
}
