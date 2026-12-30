import type { Metadata } from "next";
import { LegalPage, CONTACT_EMAIL } from "@/components/Chrome";

export const metadata: Metadata = { title: "Refund Policy" };

export default function Refunds() {
  return (
    <LegalPage title="Refund Policy">
      <h2>Automatic refunds</h2>
      <p>
        If another business takes the top spot while your payment is being processed, your payment is refunded in full automatically. The refund reaches your original payment method in 5–7 working days.
      </p>
      <h2>After you go live</h2>
      <p>
        Once your listing has taken the top spot, the payment is non-refundable. Being replaced by a higher payment is part of how ClimbTop works and is not grounds for a refund.
      </p>
      <h2>Problems with your payment</h2>
      <p>
        If money was debited but your listing did not appear, email {CONTACT_EMAIL} with your payment ID. We will either publish your listing or refund you.
      </p>
    </LegalPage>
  );
}
