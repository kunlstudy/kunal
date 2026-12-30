import { randomUUID } from "node:crypto";
import { z } from "zod";
import { db } from "@/lib/supabase";
import { razorpay } from "@/lib/razorpay";
import { getLastPrice } from "@/lib/game";

const MAX_LOGO_BYTES = 2 * 1024 * 1024;

const schema = z.object({
  name: z.string().trim().min(2).max(60),
  description: z.string().trim().min(10).max(160),
  website: z
    .string()
    .trim()
    .max(200)
    .refine((v) => {
      try {
        const u = new URL(v);
        return u.protocol === "https:" || u.protocol === "http:";
      } catch {
        return false;
      }
    }, "Enter a valid website URL starting with https://"),
});

/** Detects the real image type from magic bytes (the browser-provided type can't be trusted). */
function sniffImage(b: Uint8Array): { ext: string; mime: string } | null {
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return { ext: "png", mime: "image/png" };
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { ext: "jpg", mime: "image/jpeg" };
  if (b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45)
    return { ext: "webp", mime: "image/webp" };
  return null;
}

const fail = (error: string, status = 400) => Response.json({ error }, { status });

export async function POST(req: Request) {
  const form = await req.formData().catch(() => null);
  if (!form) return fail("Invalid request");

  const parsed = schema.safeParse({
    name: form.get("name"),
    description: form.get("description"),
    website: form.get("website"),
  });
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Invalid details");

  const logo = form.get("logo");
  if (!(logo instanceof File) || logo.size === 0) return fail("Please upload your logo");
  if (logo.size > MAX_LOGO_BYTES) return fail("Logo must be under 2 MB");
  const bytes = new Uint8Array(await logo.arrayBuffer());
  const kind = sniffImage(bytes);
  if (!kind) return fail("Logo must be a PNG, JPG or WebP image");

  try {
    const path = `${randomUUID()}.${kind.ext}`;
    const up = await db().storage.from("logos").upload(path, bytes, { contentType: kind.mime, upsert: false });
    if (up.error) throw up.error;
    const logoUrl = db().storage.from("logos").getPublicUrl(path).data.publicUrl;

    // The price is decided here on the server, never trusted from the browser.
    const amount = (await getLastPrice()) + 1;

    const order = await razorpay().orders.create({
      amount: amount * 100, // paise
      currency: "INR",
      receipt: `ct_${Date.now()}`,
      notes: { business: parsed.data.name.slice(0, 60) },
    });

    const ins = await db().from("pending_orders").insert({
      order_id: order.id,
      name: parsed.data.name,
      description: parsed.data.description,
      website: parsed.data.website,
      logo_url: logoUrl,
      amount,
    });
    if (ins.error) throw ins.error;

    return Response.json({
      orderId: order.id,
      amount,
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
    });
  } catch (e) {
    console.error("ORDER_FAILED", e);
    const notConfigured = e instanceof Error && e.message.endsWith("NOT_CONFIGURED");
    return fail(notConfigured ? "Payments are not set up yet." : "Could not start checkout. Please try again.", 500);
  }
}
